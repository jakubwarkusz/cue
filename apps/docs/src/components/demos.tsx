"use client";

import { Cue, useCue } from "@wrksz/cue";
import "@wrksz/cue/styles.css";
import { type ReactNode, useRef, useState } from "react";

import { CheckIcon, CopyIcon, MoonIcon, PageIcon, SparkIcon, SunIcon } from "./icons";

/**
 * Keeps the tallest height the palette has had, which is its full list, so typing shrinks the
 * palette inside this box instead of moving everything below it.
 */
function holdHeight(element: HTMLDivElement | null) {
	if (!element) return;
	let tallest = 0;
	// The box grows with the palette and keeps its height when the palette shrinks.
	const observer = new ResizeObserver(() => {
		const height = element.getBoundingClientRect().height;
		if (height <= tallest) return;
		tallest = height;
		element.style.minHeight = `${height}px`;
	});
	observer.observe(element);
	return () => observer.disconnect();
}

/** An inline palette drawn like the dialog, with a line under it that says what ran. */
function Frame({
	children,
	last,
	hint,
	...root
}: {
	children: ReactNode;
	last: string;
	hint: ReactNode;
} & Omit<Parameters<typeof Cue.Root>[0], "children">) {
	return (
		<div className="flex w-full max-w-md flex-col gap-3">
			<div ref={holdHeight}>
				<Cue.Root data-cue-dialog="" label="Demo commands" {...root}>
					{children}
				</Cue.Root>
			</div>
			<p className="text-center text-sm text-fd-muted-foreground" aria-live="polite">
				{last ? `Ran: ${last}` : hint}
			</p>
		</div>
	);
}

function Item({
	label,
	icon,
	onSelect,
	...rest
}: {
	label: string;
	icon?: ReactNode;
	onSelect: (label: string) => void;
	keywords?: string[];
	shortcut?: string;
}) {
	return (
		<Cue.Item id={label} label={label} onSelect={() => onSelect(label)} {...rest}>
			{icon ? <Cue.Icon>{icon}</Cue.Icon> : null}
			<Cue.Highlight />
		</Cue.Item>
	);
}

export function PaletteDemo() {
	const [last, setLast] = useState("");
	return (
		<Frame last={last} hint="Type a few letters, then pick a command.">
			<Cue.Input placeholder="Type a command or search..." />
			<Cue.List>
				<Cue.Group heading="Actions">
					<Item label="Copy link" icon={<CopyIcon />} onSelect={setLast} />
					<Item
						label="Change theme"
						icon={<MoonIcon />}
						keywords={["dark", "light"]}
						onSelect={setLast}
					/>
					<Item label="Ask AI about this page" icon={<SparkIcon />} onSelect={setLast} />
				</Cue.Group>
				<Cue.Group heading="Go to">
					<Item label="Changelog" icon={<PageIcon />} onSelect={setLast} />
					<Item label="Components" icon={<PageIcon />} onSelect={setLast} />
				</Cue.Group>
				<Cue.Empty />
			</Cue.List>
			<Cue.Footer />
		</Frame>
	);
}

export function ShortcutsDemo() {
	const [last, setLast] = useState("");
	return (
		<Frame last={last} hint="Press C or T anywhere on this page, outside a text field.">
			<Cue.Input placeholder="Search..." />
			<Cue.List>
				<Cue.Group heading="Actions">
					<Item label="Copy link" icon={<CopyIcon />} shortcut="c" onSelect={setLast} />
					<Item
						label="Change theme"
						icon={<MoonIcon />}
						shortcut="t"
						onSelect={setLast}
					/>
					<Item label="Ask AI about this page" icon={<SparkIcon />} onSelect={setLast} />
				</Cue.Group>
				<Cue.Empty />
			</Cue.List>
		</Frame>
	);
}

export function RecentDemo() {
	const [last, setLast] = useState("");
	return (
		<Frame last={last} hint="Pick a command. It moves into Recent, also after a reload.">
			<Cue.Input placeholder="Search..." />
			<Cue.List>
				<Cue.Recent storageKey="cue-docs-recent" />
				<Cue.Group heading="Actions">
					<Item label="Copy link" icon={<CopyIcon />} onSelect={setLast} />
					<Item label="Change theme" icon={<MoonIcon />} onSelect={setLast} />
					<Item label="Ask AI about this page" icon={<SparkIcon />} onSelect={setLast} />
					<Item label="Changelog" icon={<PageIcon />} onSelect={setLast} />
				</Cue.Group>
				<Cue.Empty />
			</Cue.List>
		</Frame>
	);
}

function ThemeItem() {
	const { pushPage } = useCue();
	return (
		<Cue.Item
			id="theme"
			label="Change theme..."
			onSelect={() => pushPage({ id: "theme", label: "Theme" })}
		>
			<Cue.Icon>
				<MoonIcon />
			</Cue.Icon>
			<Cue.Highlight />
		</Cue.Item>
	);
}

export function PagesDemo() {
	const [last, setLast] = useState("");
	return (
		<Frame last={last} hint="Open Change theme. Backspace in the empty field goes back.">
			<Cue.Breadcrumbs rootLabel="Commands" />
			<Cue.Input placeholder="Search..." />
			<Cue.List>
				<Cue.Group heading="Actions">
					<ThemeItem />
					<Item label="Copy link" icon={<CopyIcon />} onSelect={setLast} />
				</Cue.Group>
				<Cue.Page id="theme">
					<Cue.Group heading="Theme">
						<Item label="Light" icon={<SunIcon />} onSelect={setLast} />
						<Item label="Dark" icon={<MoonIcon />} onSelect={setLast} />
						<Item label="System" icon={<CheckIcon />} onSelect={setLast} />
					</Cue.Group>
				</Cue.Page>
				<Cue.Empty />
			</Cue.List>
		</Frame>
	);
}

const PACKAGES = [
	"react",
	"react-dom",
	"next",
	"typescript",
	"tailwindcss",
	"vitest",
	"zod",
	"date-fns",
	"motion",
	"@wrksz/cue",
	"@wrksz/docs",
	"@wrksz/themes",
];

/** Stands in for a request to your server: filters the list after 400 ms. */
function search(query: string, signal: AbortSignal): Promise<string[]> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => {
			const q = query.trim().toLowerCase();
			resolve(PACKAGES.filter((name) => name.includes(q)));
		}, 400);
		signal.addEventListener("abort", () => {
			clearTimeout(timer);
			reject(signal.reason);
		});
	});
}

export function ServerDemo() {
	const [last, setLast] = useState("");
	const [query, setQuery] = useState("");
	const [results, setResults] = useState<string[]>(PACKAGES);
	const [loading, setLoading] = useState(false);
	const request = useRef<AbortController | null>(null);

	const changeQuery = (next: string) => {
		setQuery(next);
		request.current?.abort();
		const controller = new AbortController();
		request.current = controller;
		setLoading(true);
		search(next, controller.signal)
			.then((found) => {
				setResults(found);
				setLoading(false);
			})
			.catch(() => {});
	};

	return (
		<Frame
			last={last}
			hint="Type a package name. Results arrive 400 ms later."
			query={query}
			onQueryChange={changeQuery}
			shouldFilter={false}
			loading={loading}
		>
			<Cue.Input placeholder="Search packages..." />
			<Cue.List>
				<Cue.Loading />
				<Cue.Empty />
				<Cue.Group heading="Packages">
					{results.map((name) => (
						<Item key={name} label={name} onSelect={setLast} />
					))}
				</Cue.Group>
			</Cue.List>
		</Frame>
	);
}

export function LanguagesDemo() {
	const [last, setLast] = useState("");
	return (
		<Frame last={last} hint="Try lodz, strasse or cai dat.">
			<Cue.Input placeholder="Search..." />
			<Cue.List>
				<Cue.Group heading="Commands">
					<Item label="Łódź office" onSelect={setLast} />
					<Item label="Straße öffnen" onSelect={setLast} />
					<Item label="Cài đặt" onSelect={setLast} />
					<Item label="Ρυθμίσεις" onSelect={setLast} />
					<Item label="Настройки" onSelect={setLast} />
				</Cue.Group>
				<Cue.Empty />
			</Cue.List>
		</Frame>
	);
}

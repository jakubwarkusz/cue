"use client";

import {
	type HTMLAttributes,
	type ReactElement,
	type ReactNode,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";

import { type CueStore, createCueStore } from "../core/store.js";
import type { CueFilter } from "../core/types.js";
import { CueContext, type CueContextValue, type ItemContent } from "./context.js";
import { matchesHotkey, parseHotkey } from "./dom/hotkeys.js";

/** Props for `<Cue.Root>`. */
export type CueRootProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
	children: ReactNode;
	/** External store instance for advanced or imperative control. */
	store?: CueStore | undefined;
	/** Controlled open state. */
	open?: boolean | undefined;
	/**
	 * Initial open state when uncontrolled.
	 * @default false
	 */
	defaultOpen?: boolean | undefined;
	/** Called whenever the open state changes. */
	onOpenChange?: ((open: boolean) => void) | undefined;
	/** Controlled search query. */
	query?: string | undefined;
	/**
	 * Initial search query when uncontrolled.
	 * @default ""
	 */
	defaultQuery?: string | undefined;
	/** Called whenever the search query changes. */
	onQueryChange?: ((query: string) => void) | undefined;
	/** Called whenever the highlighted item ID changes. */
	onActiveChange?: ((activeId: string | undefined) => void) | undefined;
	/**
	 * Whether keyboard navigation wraps at list boundaries.
	 * @default true
	 */
	loop?: boolean | undefined;
	/**
	 * Enable client-side filtering. Set to `false` when filtering externally.
	 * @default true
	 */
	shouldFilter?: boolean | undefined;
	/**
	 * Custom scoring and matching function.
	 * @default defaultFilter
	 */
	filter?: CueFilter | undefined;
	/** Indicates that async results are currently loading. */
	loading?: boolean | undefined;
	/** Accessible label for the command region. */
	label?: string | undefined;
	/** @internal Marks whether the root is wrapped by `<Cue.Dialog>`. */
	inDialog?: boolean | undefined;
};

/**
 * Standalone command palette container that provides the Cue store and ARIA
 * context without forcing a modal overlay.
 */
export function CueRoot({
	children,
	store: externalStore,
	open,
	defaultOpen,
	onOpenChange,
	query,
	defaultQuery,
	onQueryChange,
	onActiveChange,
	loop = true,
	shouldFilter = true,
	filter,
	loading = false,
	label,
	inDialog = false,
	...rest
}: CueRootProps): ReactElement {
	const baseId = useId();
	const [internalStore] = useState<CueStore>(() =>
		createCueStore({
			defaultOpen: open ?? defaultOpen ?? false,
			defaultQuery: query ?? defaultQuery ?? "",
			loop,
			shouldFilter,
			filter,
			onOpenChange,
			onQueryChange,
			onActiveChange,
		}),
	);
	const [itemElements] = useState<Map<string, HTMLElement>>(() => new Map());
	const [itemContents] = useState<Map<string, ItemContent>>(() => new Map());
	const inputRef = useRef<HTMLInputElement | null>(null);
	const lastPointerRef = useRef<{ x: number; y: number }>({ x: -1, y: -1 });
	const hoveredIdRef = useRef<string | undefined>(undefined);

	const store = externalStore ?? internalStore;

	// Keep store options synced with latest React props.
	useEffect(() => {
		store.setOptions({
			loop,
			shouldFilter,
			filter,
			onOpenChange,
			onQueryChange,
			onActiveChange,
		});
	}, [store, loop, shouldFilter, filter, onOpenChange, onQueryChange, onActiveChange]);

	// Sync controlled `open` prop.
	useEffect(() => {
		if (open !== undefined) store.setOpen(open);
	}, [store, open]);

	// Sync controlled `query` prop.
	useEffect(() => {
		if (query !== undefined) store.setQuery(query);
	}, [store, query]);

	// Sync `loading` prop.
	useEffect(() => {
		store.setLoading(loading);
	}, [store, loading]);

	// Run an item when its shortcut is pressed anywhere on the page.
	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent): void => {
			for (const item of store.getItems()) {
				if (item.shortcut === undefined || item.disabled) continue;
				const hotkey = parseHotkey(item.shortcut);
				if (!hotkey || !matchesHotkey(event, hotkey)) continue;
				event.preventDefault();
				item.onSelect?.();
				return;
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [store]);

	const contextValue = useMemo<CueContextValue>(
		() => ({
			store,
			listId: `${baseId}-list`,
			inputId: `${baseId}-input`,
			itemIdPrefix: `${baseId}-item`,
			inDialog,
			itemElements,
			itemContents,
			inputRef,
			lastPointerRef,
			hoveredIdRef,
		}),
		[store, baseId, inDialog, itemElements, itemContents],
	);

	return (
		<CueContext value={contextValue}>
			<div data-cue-root="" aria-label={label} {...rest}>
				{children}
			</div>
		</CueContext>
	);
}

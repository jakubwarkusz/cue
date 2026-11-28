"use client";

import { useEffect, useState } from "react";

type CapId = "cmd" | "k";
type CapPlacement = { id: CapId; x: number; y: number; w: number };

const KEY = 47;
const BOARD = { x: -12, y: -12, w: 773, h: 331 };
const CX = 374.5;
const CY = 219.5;
const W = 1000;
const H = 400;

const CAPS: readonly CapPlacement[] = [
	{ id: "k", x: 455, y: 156, w: 47 },
	{ id: "cmd", x: 481, y: 260, w: 60 },
];

const LEGENDS = {
	cmd: "M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6Z",
	k: "M7 4v16M17.5 4 7 14.5M10.6 11 18 20",
} as const;

function Cap({ x, y, w, id, pressed }: CapPlacement & { pressed: boolean }) {
	return (
		<g
			transform={`translate(${x} ${y})`}
			className="hero-cap"
			data-pressed={pressed ? "" : undefined}
		>
			<rect className="hero-cap-shadow" x={2} y={6} width={w - 4} height={KEY - 3} rx={10} />
			<g className="hero-cap-body">
				<rect
					width={w}
					height={KEY}
					rx={10}
					fill="url(#hero-skirt)"
					className="hero-cap-skirt"
				/>
				<rect
					x={4}
					y={2.5}
					width={w - 8}
					height={KEY - 10}
					rx={7.5}
					fill="url(#hero-top)"
					className="hero-cap-top"
				/>
				<path
					d={LEGENDS[id]}
					transform={`translate(${w / 2 - 9.6} ${(KEY - 10) / 2 + 2.5 - 9.6}) scale(0.8)`}
					className="hero-cap-legend"
				/>
			</g>
		</g>
	);
}

function openSearch() {
	window.dispatchEvent(
		new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true, cancelable: true }),
	);
}

export function HeroKeys() {
	const [pressed, setPressed] = useState({ cmd: false, k: false });

	useEffect(() => {
		const timers: ReturnType<typeof setTimeout>[] = [];
		if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			const at = (ms: number, next: typeof pressed) =>
				timers.push(setTimeout(() => setPressed(next), ms));
			at(700, { cmd: true, k: false });
			at(820, { cmd: true, k: true });
			at(1080, { cmd: false, k: false });
		}

		const down = (event: KeyboardEvent) =>
			setPressed({
				cmd: event.metaKey || event.ctrlKey,
				k: (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k",
			});
		const up = (event: KeyboardEvent) =>
			setPressed((current) => ({
				cmd: event.metaKey || event.ctrlKey,
				k: current.k && event.key.toLowerCase() !== "k" && (event.metaKey || event.ctrlKey),
			}));
		const reset = () => setPressed({ cmd: false, k: false });

		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", reset);
		return () => {
			for (const timer of timers) clearTimeout(timer);
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", reset);
		};
	}, []);

	return (
		<button
			type="button"
			onClick={openSearch}
			aria-label="Search the docs"
			aria-keyshortcuts="Meta+K Control+K"
			className="hero-keys group relative block h-40 w-full cursor-pointer overflow-hidden rounded-2xl bg-fd-card outline-none focus-visible:ring-2 focus-visible:ring-fd-ring sm:h-52"
		>
			<span aria-hidden className="hero-keys-fade absolute inset-0">
				<svg
					aria-hidden
					width={W}
					height={H}
					viewBox={`${CX - W / 2} ${CY - H / 2} ${W} ${H}`}
					className="hero-keys-art absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2"
				>
					<defs>
						<linearGradient id="hero-skirt" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" className="hero-stop-skirt-1" />
							<stop offset="1" className="hero-stop-skirt-2" />
						</linearGradient>
						<linearGradient id="hero-top" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" className="hero-stop-top-1" />
							<stop offset="1" className="hero-stop-top-2" />
						</linearGradient>
						<filter id="hero-blur" x="-50%" y="-50%" width="200%" height="200%">
							<feGaussianBlur stdDeviation="4" />
						</filter>
					</defs>
					<image
						href="/hero/keyboard-light.svg"
						x={BOARD.x - 1}
						y={BOARD.y - 1}
						width={BOARD.w + 2}
						height={BOARD.h + 2}
						className="dark:hidden"
					/>
					<image
						href="/hero/keyboard-dark.svg"
						x={BOARD.x - 1}
						y={BOARD.y - 1}
						width={BOARD.w + 2}
						height={BOARD.h + 2}
						className="hidden dark:inline"
					/>
					{CAPS.map((cap) => (
						<Cap key={cap.id} {...cap} pressed={pressed[cap.id]} />
					))}
				</svg>
			</span>
		</button>
	);
}

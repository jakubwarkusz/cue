"use client";

import type { ReactElement } from "react";

type KeyGlyph = {
	label: string;
	path: string;
};

const KEY_GLYPHS: Record<string, KeyGlyph> = {
	cmd: {
		label: "Command",
		path: "M6 6V4.5a1.5 1.5 0 1 0-1.5 1.5H11.5a1.5 1.5 0 1 0-1.5-1.5V11.5a1.5 1.5 0 1 0 1.5-1.5H4.5a1.5 1.5 0 1 0 1.5 1.5Z",
	},
	enter: {
		label: "Enter",
		path: "M12.75 3.5V8a1.75 1.75 0 0 1-1.75 1.75H3.25M6 7 3.25 9.75 6 12.5",
	},
	shift: {
		label: "Shift",
		path: "M8 3 3.25 8.25H6V13h4V8.25h2.75L8 3Z",
	},
	alt: {
		label: "Option",
		path: "M2.5 4.5h3l4 7h4M10 4.5h3.5",
	},
	ctrl: {
		label: "Control",
		path: "M4 10.25 8 5.75l4 4.5",
	},
	up: {
		label: "Up",
		path: "M8 13V3.25M4.5 6.75 8 3.25l3.5 3.5",
	},
	down: {
		label: "Down",
		path: "M8 3v9.75M4.5 9.25 8 12.75l3.5-3.5",
	},
	backspace: {
		label: "Backspace",
		path: "M5.5 4h7.25a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5.5L2.25 8 5.5 4ZM7.5 6.5l3 3M10.5 6.5l-3 3",
	},
};

const KEY_ALIASES: Record<string, keyof typeof KEY_GLYPHS> = {
	cmd: "cmd",
	command: "cmd",
	meta: "cmd",
	"⌘": "cmd",
	enter: "enter",
	return: "enter",
	"↵": "enter",
	shift: "shift",
	"⇧": "shift",
	alt: "alt",
	option: "alt",
	"⌥": "alt",
	ctrl: "ctrl",
	control: "ctrl",
	"⌃": "ctrl",
	up: "up",
	arrowup: "up",
	"↑": "up",
	down: "down",
	arrowdown: "down",
	"↓": "down",
	backspace: "backspace",
	"⌫": "backspace",
};

/**
 * Resolves a key name or symbol (`"cmd"`, `"enter"`, `"shift"`, `"⌘"`, `"↵"`, etc.)
 * to a 16x16 stroke SVG glyph, or `null` for literal keycap text.
 */
export function renderKeyGlyph(key: string): { icon: ReactElement; label: string } | null {
	const canonical = KEY_ALIASES[key.trim().toLowerCase()];
	if (!canonical) return null;
	const glyph = KEY_GLYPHS[canonical];
	if (!glyph) return null;

	return {
		label: glyph.label,
		icon: (
			<svg
				width="16"
				height="16"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
				data-cue-key-icon=""
			>
				<path d={glyph.path} />
			</svg>
		),
	};
}

const UI_GLYPHS = {
	search: "M7.25 12.5a5.25 5.25 0 1 0 0-10.5 5.25 5.25 0 0 0 0 10.5ZM14 14l-3-3",
	close: "M4 4l8 8M12 4l-8 8",
	enter: "M12.75 3.5V8a1.75 1.75 0 0 1-1.75 1.75H3.25M6 7 3.25 9.75 6 12.5",
} as const;

/** A 16x16 stroke glyph for Cue's own chrome: the search field, the clear button, the Enter hint. */
export function UiGlyph({ name }: { name: keyof typeof UI_GLYPHS }): ReactElement {
	return (
		<svg
			width="16"
			height="16"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			data-cue-glyph=""
		>
			<path d={UI_GLYPHS[name]} />
		</svg>
	);
}

"use client";

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- block-level ARIA live status regions for empty and loading states */

import type { HTMLAttributes, ReactElement, ReactNode } from "react";

import { useCueSnapshot } from "./context.js";
import { renderKeyGlyph } from "./key-icons.js";

/** Props for `<Cue.Empty>`. */
export type CueEmptyProps = HTMLAttributes<HTMLDivElement> & {
	children?: ReactNode | undefined;
};

/** Rendered only when no items match the current query and `loading` is `false`. */
export function CueEmpty({
	children = "No results found.",
	...rest
}: CueEmptyProps): ReactElement | null {
	const snap = useCueSnapshot();
	if (snap.filteredCount > 0 || snap.loading) return null;

	return (
		<div role="status" aria-live="polite" data-cue-empty="" {...rest}>
			{children}
		</div>
	);
}

/** Props for `<Cue.Loading>`. */
export type CueLoadingProps = HTMLAttributes<HTMLDivElement> & {
	children?: ReactNode | undefined;
};

/** Rendered only while `loading` is `true` on `<Cue.Root>` or `<Cue.Dialog>`. */
export function CueLoading({
	children = "Loading...",
	...rest
}: CueLoadingProps): ReactElement | null {
	const snap = useCueSnapshot();
	if (!snap.loading) return null;

	return (
		<div role="status" aria-live="polite" data-cue-loading="" {...rest}>
			{children}
		</div>
	);
}

/** Props for `<Cue.Separator>`. */
export type CueSeparatorProps = HTMLAttributes<HTMLHRElement>;

/** Visual divider between groups or sections. */
export function CueSeparator(props: CueSeparatorProps): ReactElement {
	return <hr data-cue-separator="" {...props} />;
}

/** Props for `<Cue.Shortcut>`. */
export type CueShortcutProps = HTMLAttributes<HTMLSpanElement> & {
	/** Sequence of keys rendered as individual `<kbd>` badges (e.g. `["cmd", "K"]`, `["enter"]`). Special keys render crisp 16x16 SVG glyphs. */
	keys?: readonly string[] | undefined;
	children?: ReactNode | undefined;
};

/** Renders keyboard shortcut badges beside a command item or footer hint. */
export function CueShortcut({ keys, children, ...rest }: CueShortcutProps): ReactElement {
	return (
		<span data-cue-shortcut="" {...rest}>
			{keys
				? keys.map((key, index) => {
						const glyph = renderKeyGlyph(key);
						return (
							<kbd
								key={`${key}-${index}`}
								data-cue-key=""
								aria-label={glyph ? glyph.label : undefined}
							>
								{glyph ? glyph.icon : key}
							</kbd>
						);
					})
				: children}
		</span>
	);
}

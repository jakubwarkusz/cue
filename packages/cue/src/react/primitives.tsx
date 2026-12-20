"use client";

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- block-level ARIA live status regions for empty and loading states */

import type { HTMLAttributes, ReactElement, ReactNode } from "react";

import { useCueContext, useCueSnapshot } from "./context.js";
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

/** Visual divider between groups. Hidden while a query sorts the list, as groups then move. */
export function CueSeparator(props: CueSeparatorProps): ReactElement | null {
	const snap = useCueSnapshot();
	if (snap.filtering) return null;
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

/** Props for `<Cue.Icon>`. */
export type CueIconProps = HTMLAttributes<HTMLSpanElement> & {
	children?: ReactNode | undefined;
};

/**
 * A small tile at the start of an item that holds its icon, logo or colour swatch, so every
 * row lines up on the same column.
 */
export function CueIcon({ children, ...rest }: CueIconProps): ReactElement {
	return (
		<span aria-hidden="true" data-cue-icon="" {...rest}>
			{children}
		</span>
	);
}

/** Props for `<Cue.Footer>`. */
export type CueFooterProps = HTMLAttributes<HTMLDivElement> & {
	/** Replaces the default hints. */
	children?: ReactNode | undefined;
};

/**
 * The strip under the list that names the keys: arrows to move, Enter to open and, inside a
 * dialog, Escape to close. Hidden on touch screens, where there are no keys to press.
 */
export function CueFooter({ children, ...rest }: CueFooterProps): ReactElement {
	const { inDialog } = useCueContext("Cue.Footer");
	return (
		<div data-cue-footer="" {...rest}>
			{children ?? (
				<>
					<span data-cue-footer-hint="">
						<CueShortcut keys={["up", "down"]} />
						Move
					</span>
					<span data-cue-footer-hint="">
						<CueShortcut keys={["enter"]} />
						Open
					</span>
					{inDialog ? (
						<span data-cue-footer-hint="" data-end="">
							<CueShortcut keys={["esc"]} />
							Close
						</span>
					) : null}
				</>
			)}
		</div>
	);
}

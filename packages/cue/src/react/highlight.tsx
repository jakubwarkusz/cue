"use client";

import { Fragment, type ReactElement, useContext } from "react";

import type { CueMatchRange } from "../core/types.js";
import { ItemContext, useCueSnapshot } from "./context.js";

/** Props for `<Cue.Highlight>`. */
export type CueHighlightProps = {
	/** Text to render. Defaults to the enclosing `<Cue.Item>` label. */
	text?: string | undefined;
	/** Explicit highlight ranges. Defaults to the ranges computed for the enclosing `<Cue.Item>`. */
	ranges?: readonly CueMatchRange[] | undefined;
};

/**
 * Renders text with `<mark data-cue-match>` around matched character ranges
 * from the active search query. Everything sits in one `<span data-cue-text>`, so the
 * text stays a single box inside a flex item; it carries `data-matching` while a range
 * matches, which the stylesheet uses to dim the unmatched letters.
 */
export function CueHighlight({ text, ranges }: CueHighlightProps): ReactElement {
	const item = useContext(ItemContext);
	const snap = useCueSnapshot();

	const resolvedText = text ?? item?.label ?? "";
	const resolvedRanges = ranges ?? (item ? snap.matches.get(item.id)?.ranges : undefined) ?? [];

	if (resolvedRanges.length === 0 || resolvedText.length === 0) {
		return <span data-cue-text="">{resolvedText}</span>;
	}

	const parts: ReactElement[] = [];
	let cursor = 0;

	for (const [start, end] of resolvedRanges) {
		const clampedStart = Math.max(cursor, Math.min(start, resolvedText.length));
		const clampedEnd = Math.max(clampedStart, Math.min(end, resolvedText.length));

		if (clampedStart > cursor) {
			parts.push(
				<Fragment key={`t-${cursor}`}>{resolvedText.slice(cursor, clampedStart)}</Fragment>,
			);
		}
		if (clampedEnd > clampedStart) {
			parts.push(
				<mark key={`m-${clampedStart}`} data-cue-match="">
					{resolvedText.slice(clampedStart, clampedEnd)}
				</mark>,
			);
		}
		cursor = clampedEnd;
	}

	if (cursor < resolvedText.length) {
		parts.push(<Fragment key={`t-${cursor}`}>{resolvedText.slice(cursor)}</Fragment>);
	}

	return (
		<span data-cue-text="" data-matching="">
			{parts}
		</span>
	);
}

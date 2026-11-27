"use client";

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- custom ARIA listbox paired with combobox input */

import {
	type HTMLAttributes,
	type ReactElement,
	type ReactNode,
	useEffect,
	useLayoutEffect,
	useRef,
} from "react";

import { useCueContext, useCueSnapshot } from "./context.js";
import { observeScrollEdges, updateScrollEdges } from "./dom/scroll-edges.js";

/** Props for `<Cue.List>`. */
export type CueListProps = HTMLAttributes<HTMLDivElement> & {
	children: ReactNode;
	/** Accessible label for the listbox. Defaults to `"Commands"`. */
	label?: string | undefined;
	/** Render the sliding active highlight indicator behind the active item. Defaults to `true`. */
	highlight?: boolean | undefined;
	/** Expose `data-fade` alongside `data-scroll-top` / `data-scroll-bottom` for edge shading. Defaults to `true`. */
	fade?: boolean | undefined;
};

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Scrollable listbox container with a smooth sliding active highlight and
 * reactive scroll-edge attributes (`data-scroll-top`, `data-scroll-bottom`).
 */
export function CueList({
	children,
	label = "Commands",
	highlight = true,
	fade = true,
	...rest
}: CueListProps): ReactElement {
	const { listId, itemElements } = useCueContext("Cue.List");
	const snap = useCueSnapshot();
	const listRef = useRef<HTMLDivElement | null>(null);
	const highlightRef = useRef<HTMLSpanElement | null>(null);

	useEffect(() => {
		const list = listRef.current;
		if (!list) return;
		return observeScrollEdges(list);
	}, []);

	useIsomorphicLayoutEffect(() => {
		const indicator = highlightRef.current;
		const list = listRef.current;
		const activeEl = snap.activeId === undefined ? undefined : itemElements.get(snap.activeId);

		if (activeEl && typeof activeEl.scrollIntoView === "function") {
			activeEl.scrollIntoView({ block: "nearest" });
		}

		if (list) {
			updateScrollEdges(list);
		}

		if (!indicator || !list) return;

		if (!activeEl) {
			indicator.style.opacity = "0";
			delete indicator.dataset.placed;
			return;
		}

		const listRect = list.getBoundingClientRect();
		const itemRect = activeEl.getBoundingClientRect();
		const top = itemRect.top - listRect.top + list.scrollTop;
		const height = itemRect.height;

		const isFirst = !("placed" in indicator.dataset);
		if (isFirst) indicator.style.transition = "none";

		indicator.style.transform = `translate3d(0, ${top}px, 0)`;
		indicator.style.height = `${height}px`;
		indicator.style.opacity = "1";
		indicator.dataset.placed = "";

		if (isFirst) {
			void indicator.offsetHeight;
			indicator.style.transition = "";
		}
	}, [snap.activeId, snap.visibleIds, snap.activePageId, itemElements]);

	return (
		<div
			ref={listRef}
			id={listId}
			role="listbox"
			aria-label={label}
			data-cue-list=""
			data-fade={fade ? "" : undefined}
			{...rest}
		>
			{highlight && <span ref={highlightRef} aria-hidden="true" data-cue-highlight="" />}
			{children}
		</div>
	);
}

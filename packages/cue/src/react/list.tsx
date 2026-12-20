"use client";

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- custom ARIA listbox paired with combobox input */

import {
	type CSSProperties,
	type HTMLAttributes,
	type PointerEvent,
	type ReactElement,
	type ReactNode,
	useEffect,
	useLayoutEffect,
	useRef,
} from "react";

import { useCueContext, useCueSnapshot } from "./context.js";
import {
	activeScrollTarget,
	animateScroll,
	type ScrollAnimation,
	transformTiming,
} from "./dom/scroll-active.js";
import { observeScrollEdges, type ScrollMetrics, updateScrollEdges } from "./dom/scroll-edges.js";

/** Visibility mode for the custom overlay scrollbar. */
export type CueScrollbarMode = "auto" | "always" | "hidden";

/** Props for `<Cue.List>`. */
export type CueListProps = HTMLAttributes<HTMLDivElement> & {
	children: ReactNode;
	/**
	 * Accessible label for the listbox.
	 * @default "Commands"
	 */
	label?: string | undefined;
	/**
	 * Render the sliding active highlight indicator behind the active item.
	 * @default true
	 */
	highlight?: boolean | undefined;
	/**
	 * Top/bottom edge fade in pixels, `true` for the default (`28px`), or `false` to disable.
	 * @default true
	 */
	fade?: boolean | number | undefined;
	/**
	 * When the scrollbar shows: `"auto"` while scrolling or hovering, `"always"` or `"hidden"`.
	 * @default "auto"
	 */
	scrollbar?: CueScrollbarMode | undefined;
};

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const MIN_THUMB_HEIGHT = 24;
const SCROLL_IDLE_MS = 600;

function syncScrollbarThumb(
	track: HTMLDivElement | null,
	thumb: HTMLDivElement | null,
	metrics: ScrollMetrics,
): void {
	if (!track || !thumb) return;

	if (!metrics.hasOverflow) {
		track.hidden = true;
		return;
	}
	track.hidden = false;

	const trackHeight = track.clientHeight;
	if (trackHeight <= 0 || metrics.scrollHeight <= 0) return;

	const ratio = metrics.clientHeight / metrics.scrollHeight;
	const thumbHeight = Math.max(MIN_THUMB_HEIGHT, Math.round(trackHeight * ratio));
	const maxScroll = Math.max(1, metrics.scrollHeight - metrics.clientHeight);
	const maxThumbTop = Math.max(0, trackHeight - thumbHeight);
	const thumbTop = (metrics.scrollTop / maxScroll) * maxThumbTop;

	thumb.style.height = `${thumbHeight}px`;
	thumb.style.transform = `translate3d(0, ${thumbTop}px, 0)`;
}

/**
 * Scrollable listbox container with a smooth sliding active highlight,
 * proportional edge fade, and a zero-dependency overlay scrollbar.
 */
export function CueList({
	children,
	label = "Commands",
	highlight = true,
	fade = true,
	scrollbar = "auto",
	style,
	...rest
}: CueListProps): ReactElement {
	const { store, listId, itemElements, hoveredIdRef, inDialog } = useCueContext("Cue.List");
	const snap = useCueSnapshot();
	const listRef = useRef<HTMLDivElement | null>(null);
	const highlightRef = useRef<HTMLSpanElement | null>(null);
	const trackRef = useRef<HTMLDivElement | null>(null);
	const thumbRef = useRef<HTMLDivElement | null>(null);
	const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const dragStateRef = useRef<{ startY: number; startScrollTop: number } | null>(null);
	const scrollAnimationRef = useRef<ScrollAnimation | null>(null);

	useEffect(() => {
		const list = listRef.current;
		if (!list) return;

		const markScrolling = (): void => {
			const track = trackRef.current;
			if (!track) return;
			track.dataset.scrolling = "";
			if (scrollTimerRef.current !== null) clearTimeout(scrollTimerRef.current);
			scrollTimerRef.current = setTimeout(() => {
				delete track.dataset.scrolling;
			}, SCROLL_IDLE_MS);
		};

		list.addEventListener("scroll", markScrolling, { passive: true });
		const stopObserve = observeScrollEdges(list, (metrics) => {
			syncScrollbarThumb(trackRef.current, thumbRef.current, metrics);
		});

		return () => {
			list.removeEventListener("scroll", markScrolling);
			stopObserve();
			scrollAnimationRef.current?.stop();
			if (scrollTimerRef.current !== null) clearTimeout(scrollTimerRef.current);
		};
	}, []);

	// Items register in the order they mount, which drifts from the screen when results are
	// inserted, moved or renamed. Read the order back from the DOM so the arrow keys follow it.
	useIsomorphicLayoutEffect(() => {
		if (snap.filtering) return;
		const mounted = snap.visibleIds.filter((id) => itemElements.has(id));
		const follows = (a: string, b: string): boolean => {
			const first = itemElements.get(a);
			const second = itemElements.get(b);
			if (!first || !second) return true;
			return (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_PRECEDING) === 0;
		};
		if (mounted.every((id, index) => index === 0 || follows(mounted[index - 1] ?? id, id))) {
			return;
		}
		store.setItemOrder(mounted.toSorted((a, b) => (follows(a, b) ? -1 : 1)));
	}, [children, snap.visibleIds, snap.filtering, itemElements, store]);

	// Any change can move the rows (a loading row above them, a group reordered), so the highlight is
	// placed again on every snapshot, not only when the active item changes.
	useIsomorphicLayoutEffect(() => {
		const indicator = highlightRef.current;
		const list = listRef.current;
		const activeEl = snap.activeId === undefined ? undefined : itemElements.get(snap.activeId);

		// A hovered item is already in view, and scrolling would move it away from the pointer.
		const hovered = snap.activeId !== undefined && hoveredIdRef.current === snap.activeId;
		hoveredIdRef.current = undefined;
		const running = scrollAnimationRef.current;
		if (!hovered && activeEl && list) {
			// Rapid key presses aim from where the last scroll was heading, not from midway.
			const from = running?.running() ? running.to : list.scrollTop;
			running?.stop();
			scrollAnimationRef.current = null;
			const target = activeScrollTarget(list, activeEl, from);
			// Scroll in step with the highlight, so the two do not drift apart while it slides.
			const timing =
				indicator && "placed" in indicator.dataset && !(inDialog && !snap.open)
					? transformTiming(indicator)
					: undefined;
			if (indicator && timing && Math.abs(target - list.scrollTop) >= 1) {
				scrollAnimationRef.current = animateScroll(list, target, timing, indicator);
			} else if (!timing) {
				list.scrollTop = target;
			}
		}

		if (list) {
			syncScrollbarThumb(trackRef.current, thumbRef.current, updateScrollEdges(list));
		}

		if (!indicator || !list) return;

		// A closed dialog that stays mounted has no sizes to measure.
		if (!activeEl || (inDialog && !snap.open)) {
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
	}, [snap, inDialog, itemElements, hoveredIdRef]);

	const handleThumbPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
		const list = listRef.current;
		if (!list) return;
		event.preventDefault();
		event.stopPropagation();
		event.currentTarget.setPointerCapture(event.pointerId);
		dragStateRef.current = { startY: event.clientY, startScrollTop: list.scrollTop };
		trackRef.current?.setAttribute("data-dragging", "");
	};

	const handleThumbPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
		const drag = dragStateRef.current;
		const list = listRef.current;
		const track = trackRef.current;
		const thumb = thumbRef.current;
		if (!drag || !list || !track || !thumb) return;

		const maxThumbTop = Math.max(1, track.clientHeight - thumb.clientHeight);
		const maxScroll = Math.max(0, list.scrollHeight - list.clientHeight);
		const deltaY = event.clientY - drag.startY;
		list.scrollTop = drag.startScrollTop + (deltaY / maxThumbTop) * maxScroll;
	};

	const handleThumbPointerUp = (event: PointerEvent<HTMLDivElement>): void => {
		if (!dragStateRef.current) return;
		dragStateRef.current = null;
		trackRef.current?.removeAttribute("data-dragging");
		if (event.currentTarget.hasPointerCapture(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId);
		}
	};

	const handleTrackPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
		const list = listRef.current;
		const track = trackRef.current;
		if (!list || !track || event.target !== track) return;
		const rect = track.getBoundingClientRect();
		const ratio = (event.clientY - rect.top) / Math.max(1, rect.height);
		list.scrollTop = ratio * (list.scrollHeight - list.clientHeight);
	};

	const fadeEnabled = fade !== false;
	const fadeStyle: CSSProperties | undefined =
		typeof fade === "number"
			? ({ "--cue-scroll-fade": `${fade}px`, ...style } as CSSProperties)
			: style;

	return (
		<div data-cue-list-wrapper="">
			<div
				ref={listRef}
				id={listId}
				role="listbox"
				aria-label={label}
				data-cue-list=""
				data-fade={fadeEnabled ? "" : undefined}
				style={fadeStyle}
				{...rest}
			>
				{highlight && <span ref={highlightRef} aria-hidden="true" data-cue-highlight="" />}
				{children}
			</div>
			{scrollbar !== "hidden" && (
				<div
					ref={trackRef}
					aria-hidden="true"
					hidden
					data-cue-scrollbar=""
					data-scrollbar-mode={scrollbar}
					onPointerDown={handleTrackPointerDown}
				>
					<div
						ref={thumbRef}
						data-cue-scrollbar-thumb=""
						onPointerDown={handleThumbPointerDown}
						onPointerMove={handleThumbPointerMove}
						onPointerUp={handleThumbPointerUp}
						onPointerCancel={handleThumbPointerUp}
					/>
				</div>
			)}
		</div>
	);
}

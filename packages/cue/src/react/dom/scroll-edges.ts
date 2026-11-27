const EDGE_THRESHOLD = 1;

/** Scroll metrics computed for a scrollable viewport element. */
export type ScrollMetrics = {
	scrollTop: number;
	scrollHeight: number;
	clientHeight: number;
	overflowTop: number;
	overflowBottom: number;
	hasOverflow: boolean;
};

/**
 * Syncs `data-scroll-top`, `data-scroll-bottom`, `--cue-overflow-top`, and
 * `--cue-overflow-bottom` on a scrollable element so CSS can render smooth,
 * proportional edge fades only when content overflows.
 */
export function updateScrollEdges(element: HTMLElement): ScrollMetrics {
	const scrollTop = Math.max(0, element.scrollTop);
	const { scrollHeight, clientHeight } = element;
	const overflowTop = scrollTop;
	const overflowBottom = Math.max(0, scrollHeight - clientHeight - scrollTop);
	const hasOverflow = scrollHeight - clientHeight > EDGE_THRESHOLD;

	element.style.setProperty("--cue-overflow-top", `${overflowTop}px`);
	element.style.setProperty("--cue-overflow-bottom", `${overflowBottom}px`);

	if (overflowTop > EDGE_THRESHOLD) {
		element.dataset.scrollTop = "";
	} else {
		delete element.dataset.scrollTop;
	}

	if (overflowBottom > EDGE_THRESHOLD) {
		element.dataset.scrollBottom = "";
	} else {
		delete element.dataset.scrollBottom;
	}

	if (hasOverflow) {
		element.dataset.hasOverflow = "";
	} else {
		delete element.dataset.hasOverflow;
	}

	return {
		scrollTop,
		scrollHeight,
		clientHeight,
		overflowTop,
		overflowBottom,
		hasOverflow,
	};
}

/**
 * Observes scroll position and element resize to keep edge fade attributes and
 * optional custom scrollbar geometry in sync.
 */
export function observeScrollEdges(
	element: HTMLElement,
	onUpdate?: (metrics: ScrollMetrics) => void,
): () => void {
	const sync = (): void => {
		const metrics = updateScrollEdges(element);
		onUpdate?.(metrics);
	};
	sync();

	element.addEventListener("scroll", sync, { passive: true });

	let observer: ResizeObserver | undefined;
	if (typeof ResizeObserver !== "undefined") {
		observer = new ResizeObserver(sync);
		observer.observe(element);
	}

	return () => {
		element.removeEventListener("scroll", sync);
		observer?.disconnect();
	};
}

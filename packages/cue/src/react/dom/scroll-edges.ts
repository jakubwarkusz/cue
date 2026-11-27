const EDGE_THRESHOLD = 1;

/**
 * Syncs `data-scroll-top` and `data-scroll-bottom` attributes on a scrollable
 * element so CSS can render top/bottom edge fades only when content overflows.
 */
export function updateScrollEdges(element: HTMLElement): void {
	const hasTop = element.scrollTop > EDGE_THRESHOLD;
	const hasBottom =
		element.scrollTop + element.clientHeight < element.scrollHeight - EDGE_THRESHOLD;

	if (hasTop) {
		element.dataset.scrollTop = "";
	} else {
		delete element.dataset.scrollTop;
	}

	if (hasBottom) {
		element.dataset.scrollBottom = "";
	} else {
		delete element.dataset.scrollBottom;
	}
}

/**
 * Observes scroll position and element resize to keep `data-scroll-top` and
 * `data-scroll-bottom` attributes up to date.
 */
export function observeScrollEdges(element: HTMLElement): () => void {
	const sync = (): void => updateScrollEdges(element);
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

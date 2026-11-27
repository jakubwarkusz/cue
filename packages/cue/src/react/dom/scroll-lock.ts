/**
 * Locks background page scrolling while a modal is open, compensating for the
 * scrollbar width so the layout underneath does not shift horizontally.
 */
export function lockBodyScroll(): () => void {
	const root = document.documentElement;
	const body = document.body;
	const scrollbarWidth = window.innerWidth - root.clientWidth;

	const prevOverflow = root.style.overflow;
	const prevPaddingRight = body.style.paddingRight;

	root.style.overflow = "hidden";
	if (scrollbarWidth > 0) {
		body.style.paddingRight = `${scrollbarWidth}px`;
	}

	return () => {
		root.style.overflow = prevOverflow;
		body.style.paddingRight = prevPaddingRight;
	};
}

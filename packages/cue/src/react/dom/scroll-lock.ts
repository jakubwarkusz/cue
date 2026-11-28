/**
 * Locks background page scrolling while a modal is open, including iOS Safari
 * where `overflow: hidden` alone still allows visual-viewport scrolling on input focus.
 */
export function lockBodyScroll(): () => void {
	const root = document.documentElement;
	const body = document.body;
	const scrollY = window.scrollY;
	const scrollbarWidth = window.innerWidth - root.clientWidth;

	const prevRootOverflow = root.style.overflow;
	const prevRootOverscroll = root.style.overscrollBehavior;
	const prevBodyPosition = body.style.position;
	const prevBodyTop = body.style.top;
	const prevBodyLeft = body.style.left;
	const prevBodyRight = body.style.right;
	const prevBodyWidth = body.style.width;
	const prevBodyOverflow = body.style.overflow;
	const prevBodyPaddingRight = body.style.paddingRight;

	root.style.overflow = "hidden";
	root.style.overscrollBehavior = "none";
	body.style.position = "fixed";
	body.style.top = `-${scrollY}px`;
	body.style.left = "0";
	body.style.right = "0";
	body.style.width = "100%";
	body.style.overflow = "hidden";
	if (scrollbarWidth > 0) {
		body.style.paddingRight = `${scrollbarWidth}px`;
	}

	return () => {
		root.style.overflow = prevRootOverflow;
		root.style.overscrollBehavior = prevRootOverscroll;
		body.style.position = prevBodyPosition;
		body.style.top = prevBodyTop;
		body.style.left = prevBodyLeft;
		body.style.right = prevBodyRight;
		body.style.width = prevBodyWidth;
		body.style.overflow = prevBodyOverflow;
		body.style.paddingRight = prevBodyPaddingRight;

		if (scrollY > 0) {
			const prevScrollBehavior = root.style.scrollBehavior;
			root.style.scrollBehavior = "auto";
			window.scrollTo(0, scrollY);
			root.style.scrollBehavior = prevScrollBehavior;
		}
	};
}

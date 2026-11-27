/**
 * Tracks `window.visualViewport` so mobile sheets stay above the on-screen
 * keyboard via `--cue-viewport-height` and `--cue-keyboard-inset` CSS variables.
 */
export function observeVisualViewport(target: HTMLElement): () => void {
	const viewport = window.visualViewport;
	if (!viewport) return () => {};

	const update = (): void => {
		const keyboardInset = Math.max(
			0,
			window.innerHeight - viewport.height - viewport.offsetTop,
		);
		target.style.setProperty("--cue-viewport-height", `${viewport.height}px`);
		target.style.setProperty("--cue-keyboard-inset", `${keyboardInset}px`);
	};

	update();
	viewport.addEventListener("resize", update);
	viewport.addEventListener("scroll", update);

	return () => {
		viewport.removeEventListener("resize", update);
		viewport.removeEventListener("scroll", update);
		target.style.removeProperty("--cue-viewport-height");
		target.style.removeProperty("--cue-keyboard-inset");
	};
}

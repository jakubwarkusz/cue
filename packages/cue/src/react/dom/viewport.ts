const KEYBOARD_OPEN_THRESHOLD = 80;

/**
 * Tracks `window.visualViewport` so modals and mobile sheets stay locked to
 * the exact visible viewport above the iOS Safari on-screen keyboard.
 *
 * Sets `--cue-viewport-top`, `--cue-viewport-height`, `--cue-keyboard-inset`,
 * and `data-keyboard-open` on `target`.
 */
export function observeVisualViewport(target: HTMLElement): () => void {
	const viewport = window.visualViewport;
	if (!viewport) return () => {};

	const update = (): void => {
		const height = Math.round(viewport.height);
		const top = Math.round(viewport.offsetTop);
		const keyboardInset = Math.max(
			0,
			Math.round(window.innerHeight - viewport.height - viewport.offsetTop),
		);
		target.style.setProperty("--cue-viewport-top", `${top}px`);
		target.style.setProperty("--cue-viewport-height", `${height}px`);
		target.style.setProperty("--cue-keyboard-inset", `${keyboardInset}px`);

		if (keyboardInset > KEYBOARD_OPEN_THRESHOLD) {
			target.dataset.keyboardOpen = "";
		} else {
			delete target.dataset.keyboardOpen;
		}
	};

	update();
	viewport.addEventListener("resize", update);
	viewport.addEventListener("scroll", update);

	return () => {
		viewport.removeEventListener("resize", update);
		viewport.removeEventListener("scroll", update);
		target.style.removeProperty("--cue-viewport-top");
		target.style.removeProperty("--cue-viewport-height");
		target.style.removeProperty("--cue-keyboard-inset");
		delete target.dataset.keyboardOpen;
	};
}

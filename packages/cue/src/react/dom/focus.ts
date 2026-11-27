const FOCUSABLE_SELECTOR = [
	"a[href]",
	"button:not([disabled])",
	"input:not([disabled])",
	"select:not([disabled])",
	"textarea:not([disabled])",
	'[tabindex]:not([tabindex="-1"])',
].join(",");

/** Returns keyboard-focusable elements inside `container` in DOM order. */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
	return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
		(element) => element.offsetParent !== null || element === document.activeElement,
	);
}

/**
 * Handles `Tab` / `Shift+Tab` inside a modal container so focus loops within
 * the dialog instead of escaping to the background document.
 */
export function trapFocusKeyDown(event: KeyboardEvent, container: HTMLElement): void {
	if (event.key !== "Tab") return;
	const focusables = getFocusableElements(container);
	if (focusables.length === 0) {
		event.preventDefault();
		container.focus();
		return;
	}

	const first = focusables[0];
	const last = focusables.at(-1);
	const active = document.activeElement;

	if (event.shiftKey) {
		if (active === first || !container.contains(active)) {
			event.preventDefault();
			last?.focus();
		}
	} else if (active === last || !container.contains(active)) {
		event.preventDefault();
		first?.focus();
	}
}

/**
 * Captures the currently focused element and returns a cleanup callback that
 * restores focus to it when the dialog closes.
 */
export function captureFocusRestore(): () => void {
	const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;

	return () => {
		if (previous && previous.isConnected) {
			previous.focus();
		}
	};
}

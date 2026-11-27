const DRAG_SLOP = 6;
const DISMISS_DISTANCE = 96;
const DISMISS_VELOCITY = 0.45;
const MAX_UPWARD_PULL = 24;
const UPWARD_DAMPING = 120;
const DISMISS_DURATION_MS = 180;

/**
 * Computes asymptotic rubber-band resistance for upward over-pull so the sheet
 * feels physical without ever detaching from the bottom edge.
 */
export function dampUpwardPull(deltaY: number): number {
	if (deltaY >= 0) return deltaY;
	return -MAX_UPWARD_PULL * (1 - Math.exp(deltaY / UPWARD_DAMPING));
}

function findScrollableList(target: EventTarget | null, boundary: HTMLElement): HTMLElement | null {
	let node = target instanceof HTMLElement ? target : null;
	while (node && node !== boundary) {
		if (node.hasAttribute("data-cue-list")) return node;
		node = node.parentElement;
	}
	return null;
}

/**
 * Attaches full-surface pointer drag-to-dismiss to a mobile sheet panel.
 *
 * Users can drag from the handle, the input/header area, or the list itself
 * once scrolled to the top (`scrollTop <= 0`). Vertical drags wait for a small
 * slop threshold so normal taps on items, inputs, and buttons work unimpeded.
 */
export function attachSheetDrag(
	panel: HTMLElement,
	overlay: HTMLElement,
	onDismiss: () => void,
): () => void {
	let activePointerId: number | null = null;
	let dragging = false;
	let startX = 0;
	let startY = 0;
	let dragOriginY = 0;
	let lastY = 0;
	let lastTime = 0;
	let velocity = 0;
	let scroller: HTMLElement | null = null;
	let dismissTimer: ReturnType<typeof setTimeout> | null = null;

	const resetStyles = (): void => {
		panel.style.transition = "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)";
		panel.style.transform = "translate3d(0, 0, 0)";
		overlay.style.transition = "opacity 220ms ease";
		overlay.style.opacity = "";
		delete panel.dataset.dragging;
	};

	const onPointerDown = (event: PointerEvent): void => {
		if (event.pointerType === "mouse" && event.button !== 0) return;
		const target = event.target instanceof HTMLElement ? event.target : null;
		if (target?.closest("[data-cue-scrollbar]")) return;

		activePointerId = event.pointerId;
		dragging = false;
		startX = event.clientX;
		startY = event.clientY;
		dragOriginY = event.clientY;
		lastY = event.clientY;
		lastTime = event.timeStamp;
		velocity = 0;
		scroller = findScrollableList(event.target, panel);
	};

	const onPointerMove = (event: PointerEvent): void => {
		if (event.pointerId !== activePointerId) return;

		const totalX = event.clientX - startX;
		const totalY = event.clientY - startY;

		if (!dragging) {
			if (Math.abs(totalY) < DRAG_SLOP) return;
			if (Math.abs(totalX) > Math.abs(totalY)) {
				activePointerId = null;
				return;
			}
			// Inside a scrollable list, only claim the gesture when pulling down at scrollTop === 0.
			if (scroller && (scroller.scrollTop > 0 || totalY < 0)) {
				activePointerId = null;
				return;
			}

			dragging = true;
			dragOriginY = event.clientY;
			lastY = event.clientY;
			lastTime = event.timeStamp;
			panel.style.transition = "none";
			overlay.style.transition = "none";
			panel.dataset.dragging = "";

			if (typeof panel.setPointerCapture === "function") {
				try {
					panel.setPointerCapture(event.pointerId);
				} catch {
					// Ignore if pointer capture is unavailable in synthetic environments.
				}
			}
		}

		const deltaY = event.clientY - dragOriginY;
		const dt = Math.max(1, event.timeStamp - lastTime);
		velocity = (event.clientY - lastY) / dt;
		lastY = event.clientY;
		lastTime = event.timeStamp;

		const offset = dampUpwardPull(deltaY);
		panel.style.transform = `translate3d(0, ${offset}px, 0)`;

		if (deltaY > 0) {
			const panelHeight = Math.max(240, panel.getBoundingClientRect().height);
			const progress = Math.min(1, deltaY / panelHeight);
			overlay.style.opacity = String(Math.max(0.15, 1 - progress * 0.85));
		} else {
			overlay.style.opacity = "1";
		}
	};

	const onTouchMove = (event: TouchEvent): void => {
		if (dragging) {
			event.preventDefault();
		}
	};

	const onPointerEnd = (event: PointerEvent): void => {
		if (event.pointerId !== activePointerId) return;
		activePointerId = null;

		if (!dragging) return;
		dragging = false;

		const deltaY = event.clientY - dragOriginY;

		if (
			typeof panel.hasPointerCapture === "function" &&
			panel.hasPointerCapture(event.pointerId)
		) {
			panel.releasePointerCapture(event.pointerId);
		}

		if (deltaY > DISMISS_DISTANCE || (deltaY > 24 && velocity > DISMISS_VELOCITY)) {
			delete panel.dataset.dragging;
			panel.style.transition = `transform ${DISMISS_DURATION_MS}ms cubic-bezier(0.32, 0.72, 0, 1)`;
			panel.style.transform = "translate3d(0, 100%, 0)";
			overlay.style.transition = `opacity ${DISMISS_DURATION_MS}ms ease`;
			overlay.style.opacity = "0";
			dismissTimer = setTimeout(() => {
				dismissTimer = null;
				onDismiss();
			}, DISMISS_DURATION_MS);
			return;
		}

		resetStyles();
	};

	panel.addEventListener("pointerdown", onPointerDown);
	panel.addEventListener("pointermove", onPointerMove);
	panel.addEventListener("pointerup", onPointerEnd);
	panel.addEventListener("pointercancel", onPointerEnd);
	panel.addEventListener("touchmove", onTouchMove, { passive: false });

	return () => {
		if (dismissTimer !== null) clearTimeout(dismissTimer);
		panel.removeEventListener("pointerdown", onPointerDown);
		panel.removeEventListener("pointermove", onPointerMove);
		panel.removeEventListener("pointerup", onPointerEnd);
		panel.removeEventListener("pointercancel", onPointerEnd);
		panel.removeEventListener("touchmove", onTouchMove);
		panel.style.removeProperty("transform");
		panel.style.removeProperty("transition");
		overlay.style.removeProperty("opacity");
		overlay.style.removeProperty("transition");
		delete panel.dataset.dragging;
	};
}

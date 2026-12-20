/**
 * Where `list` has to scroll, moving as little as possible from `from`, so the active item and the
 * whole item on each side of it are in view, clear of the edge fade. Group headings between them
 * come along. When the list is too short for that, only the active item is kept in view.
 */
export function activeScrollTarget(list: HTMLElement, active: HTMLElement, from: number): number {
	const items = [...list.querySelectorAll<HTMLElement>("[data-cue-item]")].filter(
		(item) => item.getClientRects().length > 0,
	);
	const index = items.indexOf(active);
	if (index === -1) return from;

	const listTop = list.getBoundingClientRect().top - list.scrollTop;
	const span = (item: HTMLElement): { top: number; bottom: number } => {
		const rect = item.getBoundingClientRect();
		return { top: rect.top - listTop, bottom: rect.bottom - listTop };
	};

	const fade =
		Number.parseFloat(getComputedStyle(list).getPropertyValue("--cue-scroll-fade")) || 0;
	const height = list.clientHeight;
	const maxScroll = list.scrollHeight - height;
	const own = span(active);
	const previous = items[index - 1];
	const next = items[index + 1];
	// The first and last items go to the very edge, so the heading or padding around them shows.
	const top = previous ? span(previous).top - fade : 0;
	const bottom = next ? span(next).bottom + fade : list.scrollHeight;

	const fit = (start: number, end: number): number | undefined => {
		const min = end - height;
		if (min > start) return undefined;
		return Math.min(Math.max(from, min), start);
	};

	const target = fit(top, bottom) ?? fit(own.top - fade, own.bottom + fade) ?? own.top;
	return Math.min(Math.max(target, 0), Math.max(maxScroll, 0));
}

/** Duration and easing of a transition, read from computed styles. */
export type ScrollTiming = { duration: number; ease: (progress: number) => number };

/**
 * The timing of the first `transform` transition on `element`, so scrolling can move in step with
 * it. Returns `undefined` when it does not animate, e.g. under reduced motion.
 */
export function transformTiming(element: HTMLElement): ScrollTiming | undefined {
	const style = getComputedStyle(element);
	const properties = style.transitionProperty.split(",").map((part) => part.trim());
	let index = properties.indexOf("transform");
	if (index === -1) index = properties.indexOf("all");
	if (index === -1) return undefined;

	const pick = (list: string[]): string => list[index % list.length] ?? "";
	const duration = Number.parseFloat(pick(style.transitionDuration.split(","))) * 1000;
	if (!(duration > 0)) return undefined;

	const easing = pick(style.transitionTimingFunction.split(/,(?![^(]*\))/)).trim();
	const match = /^cubic-bezier\(([^)]+)\)$/.exec(easing);
	const points = match?.[1]?.split(",").map(Number);
	const curve =
		points?.length === 4 && points.every(Number.isFinite)
			? (points as [number, number, number, number])
			: NAMED_CURVES[easing];
	if (!curve) return { duration, ease: (progress) => progress };
	return { duration, ease: cubicBezier(...curve) };
}

const NAMED_CURVES: Record<string, [number, number, number, number]> = {
	ease: [0.25, 0.1, 0.25, 1],
	"ease-in": [0.42, 0, 1, 1],
	"ease-out": [0, 0, 0.58, 1],
	"ease-in-out": [0.42, 0, 0.58, 1],
};

/** One axis of a cubic Bézier curve whose ends sit at 0 and 1. */
function bezierAxis(a: number, b: number, t: number): number {
	return 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
}

function cubicBezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
	return (x) => {
		if (x <= 0) return 0;
		if (x >= 1) return 1;
		let low = 0;
		let high = 1;
		for (let step = 0; step < 24; step++) {
			const mid = (low + high) / 2;
			if (bezierAxis(x1, x2, mid) < x) low = mid;
			else high = mid;
		}
		return bezierAxis(y1, y2, (low + high) / 2);
	};
}

/** A running scroll animation. */
export type ScrollAnimation = { to: number; running: () => boolean; stop: () => void };

/** The running CSS transition of `transform` on `element`, if any. */
function transformTransition(element: HTMLElement): Animation | undefined {
	if (typeof element.getAnimations !== "function") return undefined;
	return element
		.getAnimations()
		.find(
			(animation) =>
				"transitionProperty" in animation && animation.transitionProperty === "transform",
		);
}

/**
 * Scrolls `list` to `to`, frame by frame at the point the `transform` transition on `follow` has
 * reached, so both land together. Without such a transition it runs on its own clock with
 * `timing`. Stops when the person scrolls the list themselves.
 */
export function animateScroll(
	list: HTMLElement,
	to: number,
	timing: ScrollTiming,
	follow: HTMLElement,
): ScrollAnimation {
	const from = list.scrollTop;
	let start: number | undefined;
	let followed = false;
	let expected = from;
	let running = true;
	let frame = requestAnimationFrame(function tick(now) {
		// Someone else moved the list, e.g. a wheel or a drag on the scrollbar.
		if (Math.abs(list.scrollTop - expected) > 1) {
			running = false;
			return;
		}
		const transition = transformTransition(follow);
		let eased: number;
		if (transition && transition.playState !== "finished") {
			followed = true;
			eased = transition.effect?.getComputedTiming().progress ?? 0;
		} else if (followed) {
			eased = 1;
		} else {
			start ??= now;
			eased = timing.ease(Math.min((now - start) / timing.duration, 1));
		}
		list.scrollTop = from + (to - from) * eased;
		expected = list.scrollTop;
		if (eased < 1 || (transition && transition.playState !== "finished")) {
			frame = requestAnimationFrame(tick);
		} else {
			running = false;
		}
	});
	return {
		to,
		running: () => running,
		stop: () => {
			running = false;
			cancelAnimationFrame(frame);
		},
	};
}

import type { CueItemRecord } from "./types.js";

function isSelectable(id: string, items: ReadonlyMap<string, CueItemRecord>): boolean {
	const item = items.get(id);
	return item !== undefined && item.disabled !== true;
}

/**
 * Returns the first or last selectable item ID from `visibleIds`, skipping
 * disabled entries.
 */
export function boundaryActiveId(
	visibleIds: readonly string[],
	items: ReadonlyMap<string, CueItemRecord>,
	edge: "first" | "last",
): string | undefined {
	if (visibleIds.length === 0) return undefined;

	if (edge === "first") {
		for (const id of visibleIds) {
			if (isSelectable(id, items)) return id;
		}
		return undefined;
	}

	for (let i = visibleIds.length - 1; i >= 0; i--) {
		const id = visibleIds[i];
		if (id !== undefined && isSelectable(id, items)) return id;
	}
	return undefined;
}

/**
 * Keeps `currentId` if it is still visible and selectable; otherwise falls back
 * to the first selectable visible item.
 */
export function resolveActiveId(
	currentId: string | undefined,
	visibleIds: readonly string[],
	items: ReadonlyMap<string, CueItemRecord>,
): string | undefined {
	if (
		currentId !== undefined &&
		visibleIds.includes(currentId) &&
		isSelectable(currentId, items)
	) {
		return currentId;
	}
	return boundaryActiveId(visibleIds, items, "first");
}

/**
 * Moves the active highlight by `direction` (`1` for next, `-1` for previous),
 * skipping disabled items and optionally wrapping at the list boundaries.
 */
export function stepActiveId(
	currentId: string | undefined,
	visibleIds: readonly string[],
	items: ReadonlyMap<string, CueItemRecord>,
	direction: 1 | -1,
	loop: boolean,
): string | undefined {
	const count = visibleIds.length;
	if (count === 0) return undefined;

	const currentIndex = currentId === undefined ? -1 : visibleIds.indexOf(currentId);
	if (currentIndex === -1) {
		return boundaryActiveId(visibleIds, items, direction === 1 ? "first" : "last");
	}

	for (let step = 1; step <= count; step++) {
		const rawIndex = currentIndex + step * direction;
		if (!loop && (rawIndex < 0 || rawIndex >= count)) {
			return currentId;
		}
		const wrappedIndex = ((rawIndex % count) + count) % count;
		const candidate = visibleIds[wrappedIndex];
		if (candidate !== undefined && isSelectable(candidate, items)) {
			return candidate;
		}
	}

	return currentId;
}

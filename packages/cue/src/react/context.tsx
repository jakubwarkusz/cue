"use client";

import {
	type Context,
	createContext,
	type HTMLAttributes,
	type ReactNode,
	useContext,
	useSyncExternalStore,
} from "react";

import type { CueStore } from "../core/store.js";
import type { CuePageEntry, CueSnapshot } from "../core/types.js";

/** What an item draws, so `<Cue.Recent>` can show the same thing again. */
export type ItemContent = {
	id: string;
	props: Omit<HTMLAttributes<HTMLDivElement>, "id" | "onSelect"> & {
		children?: ReactNode | undefined;
		shortcut?: string | undefined;
		enterHint?: boolean | undefined;
	};
};

/** Internal runtime context shared across all Cue primitives inside a `Cue.Root`. */
export type CueContextValue = {
	store: CueStore;
	listId: string;
	inputId: string;
	itemIdPrefix: string;
	/** Whether this tree is rendered inside a `Cue.Dialog` (controls default `closeOnSelect`). */
	inDialog: boolean;
	/** DOM elements of mounted items, used to place the sliding highlight and scroll the active one into view. */
	itemElements: Map<string, HTMLElement>;
	/** Contents of mounted items by `recentKey`. */
	itemContents: Map<string, ItemContent>;
	/** Ref to the mounted `Cue.Input` element for automatic focus management. */
	inputRef: { current: HTMLInputElement | null };
	/** Last pointer coordinates, used to ignore accidental hover events caused by keyboard scrolling. */
	lastPointerRef: { current: { x: number; y: number } };
	/** The item the pointer just made active, so the list does not scroll to it. */
	hoveredIdRef: { current: string | undefined };
};

export const CueContext: Context<CueContextValue | null> = createContext<CueContextValue | null>(
	null,
);

/** Context providing the enclosing `<Cue.Page>` identifier. `undefined` means the root page. */
export const PageContext: Context<string | undefined> = createContext<string | undefined>(
	undefined,
);

/** Context providing the enclosing `<Cue.Group>` identifier. */
export const GroupContext: Context<string | undefined> = createContext<string | undefined>(
	undefined,
);

/** Whether the items inside repeat commands that are already in the list. */
export const RecentContext: Context<boolean> = createContext<boolean>(false);

/** Context providing the enclosing `<Cue.Item>` identity for `<Cue.Highlight>`. */
export type ItemContextValue = {
	id: string;
	label: string;
};

export const ItemContext: Context<ItemContextValue | null> = createContext<ItemContextValue | null>(
	null,
);

/** Returns the enclosing `CueContextValue` or throws a helpful error when used outside `Cue.Root`. */
export function useCueContext(componentName: string): CueContextValue {
	const ctx = useContext(CueContext);
	if (!ctx) {
		throw new Error(`<${componentName}> must be rendered inside <Cue.Root> or <Cue.Dialog>.`);
	}
	return ctx;
}

/** Subscribes to the reactive `CueSnapshot` of the nearest `Cue.Root`. */
export function useCueSnapshot(): CueSnapshot {
	const { store } = useCueContext("useCueSnapshot");
	return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

/**
 * True while the items of the shown page have rendered but not registered yet: on the server, while
 * hydrating and on the first client render. Items and groups show as they will with no query, so an
 * inline palette is there on first paint instead of appearing a frame later.
 */
export function isAwaitingItems(
	store: CueStore,
	snap: CueSnapshot,
	pageId: string | undefined,
): boolean {
	if (snap.query.trim() !== "" || pageId !== snap.activePageId) return false;
	for (const _ of store.getItems()) return false;
	return true;
}

/** Computes the deterministic DOM `id` for a registered item option. */
export function getItemDomId(prefix: string, itemId: string): string {
	return `${prefix}-${itemId}`;
}

/** Public state and actions returned by `useCue()`. */
export type UseCueResult = {
	/** Whether the command surface is currently open. */
	open: boolean;
	/** Opens or closes the command surface. */
	setOpen: (open: boolean) => void;
	/** Toggles the open state. */
	toggle: () => void;
	/** Current search query. */
	query: string;
	/** Updates the search query. */
	setQuery: (query: string) => void;
	/** Whether an async source is currently loading. */
	loading: boolean;
	/** Currently highlighted item ID. */
	activeId: string | undefined;
	/** Highlights a specific item ID. */
	setActiveId: (id: string | undefined) => void;
	/** Stack of nested pages. */
	pages: readonly CuePageEntry[];
	/** Active page ID, or `undefined` on the root page. */
	activePageId: string | undefined;
	/** Pushes a nested page onto the stack and clears the query. */
	pushPage: (page: CuePageEntry) => void;
	/** Pops the top page from the stack. Returns `true` when popped. */
	popPage: () => boolean;
	/** Resets navigation back to the root page. */
	resetPages: () => void;
	/** Total number of visible items matching the current query. */
	filteredCount: number;
};

/**
 * Exposes reactive Cue state and navigation actions to any component inside
 * `<Cue.Root>` or `<Cue.Dialog>`.
 */
export function useCue(): UseCueResult {
	const { store } = useCueContext("useCue");
	const snap = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

	return {
		open: snap.open,
		setOpen: (nextOpen) => store.setOpen(nextOpen),
		toggle: () => store.toggleOpen(),
		query: snap.query,
		setQuery: (nextQuery) => store.setQuery(nextQuery),
		loading: snap.loading,
		activeId: snap.activeId,
		setActiveId: (id) => store.setActiveId(id),
		pages: snap.pages,
		activePageId: snap.activePageId,
		pushPage: (page) => store.pushPage(page),
		popPage: () => store.popPage(),
		resetPages: () => store.resetPages(),
		filteredCount: snap.filteredCount,
	};
}

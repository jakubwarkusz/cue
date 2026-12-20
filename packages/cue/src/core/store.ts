import { boundaryActiveId, resolveActiveId, stepActiveId } from "./navigation.js";
import { defaultFilter } from "./score.js";
import type {
	CueFilter,
	CueGroupRecord,
	CueItemRecord,
	CueMatchEntry,
	CuePageEntry,
	CueSnapshot,
	CueStoreOptions,
} from "./types.js";

const EMPTY_MATCHES: ReadonlyMap<string, CueMatchEntry> = new Map();
const EMPTY_GROUPS: ReadonlySet<string> = new Set();
/** The most a command that is used often moves up in search. */
const MAX_BOOST = 0.1;

const EMPTY_RANKS: ReadonlyMap<string, number> = new Map();

const SERVER_SNAPSHOT: CueSnapshot = {
	open: false,
	query: "",
	loading: false,
	activeId: undefined,
	pages: [],
	activePageId: undefined,
	visibleIds: [],
	matches: EMPTY_MATCHES,
	visibleGroups: EMPTY_GROUPS,
	filtering: false,
	groupRanks: EMPTY_RANKS,
	filteredCount: 0,
};

/** External state container driving Cue primitives via `useSyncExternalStore`. */
export type CueStore = {
	/** Subscribe to state snapshot updates. Returns an unsubscribe function. */
	subscribe(listener: () => void): () => void;
	/** Returns the current immutable state snapshot. */
	getSnapshot(): CueSnapshot;
	/** Returns a deterministic SSR snapshot. */
	getServerSnapshot(): CueSnapshot;

	/** Registers or updates a command item. Returns an unregister callback. */
	registerItem(item: CueItemRecord): () => void;
	/** Looks up a registered item record by ID. */
	getItem(id: string): CueItemRecord | undefined;
	/** All registered items, on every page that is mounted. */
	getItems(): Iterable<CueItemRecord>;
	/** Registers or updates a group. Returns an unregister callback. */
	registerGroup(group: CueGroupRecord): () => void;
	/** Puts the given items in this order when no query sorts them. */
	setItemOrder(ids: readonly string[]): void;

	/** Opens or closes the command surface. */
	setOpen(open: boolean): void;
	/** Toggles the open state. */
	toggleOpen(): void;
	/** Updates the search query and recomputes matches. */
	setQuery(query: string): void;
	/** Sets the async loading indicator state. */
	setLoading(loading: boolean): void;
	/** Explicitly highlights an item by ID (ignored if disabled or hidden). */
	setActiveId(id: string | undefined): void;

	/** Moves highlight to the next (`1`) or previous (`-1`) selectable item. */
	move(direction: 1 | -1): void;
	/** Moves highlight to the first selectable visible item. */
	first(): void;
	/** Moves highlight to the last selectable visible item. */
	last(): void;
	/** Invokes `onSelect` on the currently active item, if any. Returns `true` when invoked. */
	selectActive(): boolean;

	/** Tells `subscribeSelect` listeners that the item with this `recentKey` was used. */
	notifySelect(recentKey: string): void;
	/** Calls the listener with the `recentKey` of each used item. Returns an unsubscribe function. */
	subscribeSelect(listener: (recentKey: string) => void): () => void;
	/** Sets how much items move up in search, from `0` to `1` by `recentKey`. */
	setBoosts(boosts: ReadonlyMap<string, number>): void;

	/** Pushes a nested page onto the navigation stack and clears the query. A page already on the stack is gone back to instead. */
	pushPage(page: CuePageEntry): void;
	/** Pops the top page from the navigation stack and clears the query. Returns `true` when popped. */
	popPage(): boolean;
	/** Resets navigation back to the root page and clears the query. */
	resetPages(): void;

	/** Updates reactive store options (such as `loop`, `shouldFilter`, or callbacks). */
	setOptions(options: Partial<CueStoreOptions>): void;
};

/**
 * Creates a zero-dependency Cue store compatible with React's `useSyncExternalStore`.
 */
export function createCueStore(initialOptions: CueStoreOptions = {}): CueStore {
	const listeners = new Set<() => void>();
	const items = new Map<string, CueItemRecord>();
	const itemOrder = new Map<string, number>();
	const groups = new Map<string, CueGroupRecord>();
	const selectListeners = new Set<(recentKey: string) => void>();

	let nextOrder = 0;
	let loop = initialOptions.loop ?? true;
	let shouldFilter = initialOptions.shouldFilter ?? true;
	let filter: CueFilter = initialOptions.filter ?? defaultFilter;
	let onOpenChange = initialOptions.onOpenChange;
	let onQueryChange = initialOptions.onQueryChange;
	let onActiveChange = initialOptions.onActiveChange;

	let open = initialOptions.defaultOpen ?? false;
	let query = initialOptions.defaultQuery ?? "";
	let loading = false;
	let pages: readonly CuePageEntry[] = [];
	let activeId: string | undefined;
	/** Whether someone picked the active item. Until then the first one stays active. */
	let activePicked = false;
	let boosts: ReadonlyMap<string, number> = new Map();

	let snapshot: CueSnapshot = computeSnapshot(false);

	function emit(): void {
		for (const listener of listeners) listener();
	}

	function computeSnapshot(resetActive: boolean): CueSnapshot {
		const activePageId = pages.at(-1)?.id;
		const trimmedQuery = query.trim();
		const isFiltering = shouldFilter && trimmedQuery.length > 0;

		const matches = new Map<string, CueMatchEntry>();
		const ranked: Array<{ id: string; score: number; priority: number; order: number }> = [];

		for (const item of items.values()) {
			if (item.pageId !== activePageId) continue;

			if (!isFiltering || item.forceMount) {
				const entry: CueMatchEntry = { id: item.id, score: 1, ranges: [], rank: 0 };
				matches.set(item.id, entry);
				ranked.push({
					id: item.id,
					score: 1,
					priority: item.priority ?? 0,
					order: itemOrder.get(item.id) ?? 0,
				});
				continue;
			}

			const result = filter(item, trimmedQuery);
			if (result.score <= 0) continue;

			const boost = item.recentKey === undefined ? 0 : (boosts.get(item.recentKey) ?? 0);
			const score = result.score * (1 + boost * MAX_BOOST);

			matches.set(item.id, {
				id: item.id,
				score,
				ranges: result.ranges,
				rank: 0,
			});
			ranked.push({
				id: item.id,
				score,
				priority: item.priority ?? 0,
				order: itemOrder.get(item.id) ?? 0,
			});
		}

		if (isFiltering) {
			ranked.sort(
				(a, b) => b.score - a.score || b.priority - a.priority || a.order - b.order,
			);
		} else {
			ranked.sort((a, b) => a.order - b.order);
		}

		// A group stays together on screen and sits where its best item ranks, so the order
		// for the keyboard has to be flattened group by group too.
		const blocks = new Map<string, string[]>();
		for (const { id } of ranked) {
			const groupId = items.get(id)?.groupId;
			const key = groupId === undefined ? `item:${id}` : `group:${groupId}`;
			const block = blocks.get(key);
			if (block) block.push(id);
			else blocks.set(key, [id]);
		}
		const visibleIds = [...blocks.values()].flat();

		const visibleGroups = new Set<string>();
		const groupRanks = new Map<string, number>();
		for (const [rank, id] of visibleIds.entries()) {
			const match = matches.get(id);
			if (match) match.rank = rank;
			const groupId = items.get(id)?.groupId;
			if (groupId === undefined) continue;
			visibleGroups.add(groupId);
			if (!groupRanks.has(groupId)) groupRanks.set(groupId, rank);
		}
		for (const group of groups.values()) {
			if (group.pageId === activePageId && group.forceMount) {
				visibleGroups.add(group.id);
				if (!groupRanks.has(group.id)) groupRanks.set(group.id, visibleIds.length);
			}
		}

		if (resetActive) activePicked = false;
		const nextActiveId = !activePicked
			? boundaryActiveId(visibleIds, items, "first")
			: resolveActiveId(activeId, visibleIds, items);

		activeId = nextActiveId;

		return {
			open,
			query,
			loading,
			activeId: nextActiveId,
			pages,
			activePageId,
			visibleIds,
			matches,
			visibleGroups,
			filtering: isFiltering,
			groupRanks,
			filteredCount: visibleIds.length,
		};
	}

	function commit(resetActive: boolean): void {
		const prevActiveId = snapshot.activeId;
		snapshot = computeSnapshot(resetActive);
		if (snapshot.activeId !== prevActiveId) {
			onActiveChange?.(snapshot.activeId);
		}
		emit();
	}

	function updateActive(nextActiveId: string | undefined): void {
		activePicked = nextActiveId !== undefined;
		if (nextActiveId === snapshot.activeId) return;
		activeId = nextActiveId;
		snapshot = { ...snapshot, activeId: nextActiveId };
		onActiveChange?.(nextActiveId);
		emit();
	}

	return {
		subscribe(listener: () => void): () => void {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},

		getSnapshot(): CueSnapshot {
			return snapshot;
		},

		getServerSnapshot(): CueSnapshot {
			return SERVER_SNAPSHOT;
		},

		registerItem(item: CueItemRecord): () => void {
			if (!itemOrder.has(item.id)) {
				itemOrder.set(item.id, nextOrder++);
			}
			items.set(item.id, item);
			commit(false);

			return () => {
				if (items.get(item.id) !== item) return;
				items.delete(item.id);
				itemOrder.delete(item.id);
				commit(false);
			};
		},

		getItem(id: string): CueItemRecord | undefined {
			return items.get(id);
		},

		getItems(): Iterable<CueItemRecord> {
			return items.values();
		},

		notifySelect(recentKey: string): void {
			for (const listener of selectListeners) listener(recentKey);
		},

		subscribeSelect(listener: (recentKey: string) => void): () => void {
			selectListeners.add(listener);
			return () => {
				selectListeners.delete(listener);
			};
		},

		setBoosts(nextBoosts: ReadonlyMap<string, number>): void {
			boosts = nextBoosts;
			if (snapshot.filtering) commit(false);
		},

		registerGroup(group: CueGroupRecord): () => void {
			groups.set(group.id, group);
			commit(false);

			return () => {
				if (groups.get(group.id) !== group) return;
				groups.delete(group.id);
				commit(false);
			};
		},

		setItemOrder(ids: readonly string[]): void {
			const known = ids.filter((id) => itemOrder.has(id));
			const orders = known.map((id) => itemOrder.get(id) ?? 0).toSorted((a, b) => a - b);
			let changed = false;
			for (const [index, id] of known.entries()) {
				const order = orders[index] ?? 0;
				if (itemOrder.get(id) === order) continue;
				itemOrder.set(id, order);
				changed = true;
			}
			if (changed) commit(false);
		},

		setOpen(nextOpen: boolean): void {
			if (open === nextOpen) return;
			open = nextOpen;
			commit(nextOpen);
			onOpenChange?.(nextOpen);
		},

		toggleOpen(): void {
			this.setOpen(!open);
		},

		setQuery(nextQuery: string): void {
			if (query === nextQuery) return;
			query = nextQuery;
			commit(true);
			onQueryChange?.(nextQuery);
		},

		setLoading(nextLoading: boolean): void {
			if (loading === nextLoading) return;
			loading = nextLoading;
			snapshot = { ...snapshot, loading };
			emit();
		},

		setActiveId(id: string | undefined): void {
			if (id === undefined) {
				updateActive(undefined);
				return;
			}
			const item = items.get(id);
			if (!item || item.disabled || !snapshot.visibleIds.includes(id)) return;
			updateActive(id);
		},

		move(direction: 1 | -1): void {
			const next = stepActiveId(
				snapshot.activeId,
				snapshot.visibleIds,
				items,
				direction,
				loop,
			);
			updateActive(next);
		},

		first(): void {
			updateActive(boundaryActiveId(snapshot.visibleIds, items, "first"));
		},

		last(): void {
			updateActive(boundaryActiveId(snapshot.visibleIds, items, "last"));
		},

		selectActive(): boolean {
			const current =
				snapshot.activeId === undefined ? undefined : items.get(snapshot.activeId);
			if (!current || current.disabled || !current.onSelect) return false;
			current.onSelect();
			return true;
		},

		pushPage(page: CuePageEntry): void {
			// A page already on the stack is gone back to, so pressing a shortcut again stacks nothing.
			const open = pages.findIndex((entry) => entry.id === page.id);
			pages = open === -1 ? [...pages, page] : [...pages.slice(0, open), page];
			const queryChanged = query !== "";
			query = "";
			commit(true);
			if (queryChanged) onQueryChange?.("");
		},

		popPage(): boolean {
			if (pages.length === 0) return false;
			pages = pages.slice(0, -1);
			const queryChanged = query !== "";
			query = "";
			commit(true);
			if (queryChanged) onQueryChange?.("");
			return true;
		},

		resetPages(): void {
			if (pages.length === 0 && query === "") return;
			pages = [];
			const queryChanged = query !== "";
			query = "";
			commit(true);
			if (queryChanged) onQueryChange?.("");
		},

		setOptions(options: Partial<CueStoreOptions>): void {
			let needsRecompute = false;
			if (options.loop !== undefined) loop = options.loop;
			if (options.shouldFilter !== undefined && options.shouldFilter !== shouldFilter) {
				shouldFilter = options.shouldFilter;
				needsRecompute = true;
			}
			if (options.filter !== undefined && options.filter !== filter) {
				filter = options.filter;
				needsRecompute = true;
			}
			if ("onOpenChange" in options) onOpenChange = options.onOpenChange;
			if ("onQueryChange" in options) onQueryChange = options.onQueryChange;
			if ("onActiveChange" in options) onActiveChange = options.onActiveChange;
			if (needsRecompute) commit(true);
		},
	};
}

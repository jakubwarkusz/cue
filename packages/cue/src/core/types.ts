/** Half-open `[start, end)` character index range within a label string. */
export type CueMatchRange = readonly [start: number, end: number];

/** Result of matching a single item against a search query. */
export type CueScoreResult = {
	/** Normalized relevance score. Values `<= 0` exclude the item from results. */
	score: number;
	/** Matched character ranges inside the item's `label`, sorted and non-overlapping. */
	ranges: readonly CueMatchRange[];
};

/** Custom filter function used to score and match an item against the current query. */
export type CueFilter = (item: CueItemRecord, query: string) => CueScoreResult;

/** Metadata registered for a single command item without reading the DOM. */
export type CueItemRecord = {
	/** Unique identifier for the item within the store. */
	id: string;
	/** Primary display text used for matching, ranking and highlight ranges. */
	label: string;
	/** Optional search aliases (e.g. synonyms, tags, shortcuts) matched alongside `label`. */
	keywords?: readonly string[] | undefined;
	/** Identifier of the parent group, if the item belongs to a `<Cue.Group>`. */
	groupId?: string | undefined;
	/** Identifier of the page this item belongs to. `undefined` means the root page. */
	pageId?: string | undefined;
	/** Prevents selection and skips the item during keyboard navigation. */
	disabled?: boolean | undefined;
	/** Always keep the item visible regardless of the current search query. */
	forceMount?: boolean | undefined;
	/** Higher priority breaks ties and boosts ranking when scores are equal. Defaults to `0`. */
	priority?: number | undefined;
	/** Callback invoked when the item is activated via click or Enter. */
	onSelect?: (() => void) | undefined;
	/** Keys that run the item from anywhere on the page, e.g. `"mod+shift+c"`. */
	shortcut?: string | undefined;
	/** Name the item is remembered by in `<Cue.Recent>`. */
	recentKey?: string | undefined;
};

/** Metadata registered for a logical group of items. */
export type CueGroupRecord = {
	/** Unique group identifier. */
	id: string;
	/** Optional visible heading for the group. */
	heading?: string | undefined;
	/** Identifier of the page this group belongs to. `undefined` means the root page. */
	pageId?: string | undefined;
	/** Keep the group visible even when all of its items are filtered out. */
	forceMount?: boolean | undefined;
};

/** Entry on the nested navigation page stack. */
export type CuePageEntry = {
	/** Unique page identifier matching `CueItemRecord.pageId`. */
	id: string;
	/** Optional human-readable label for breadcrumbs or headers. */
	label?: string | undefined;
};

/** Computed visibility and score metadata for a registered item. */
export type CueMatchEntry = {
	/** Item identifier. */
	id: string;
	/** Relevance score from the active filter (`1` when query is empty). */
	score: number;
	/** Highlight ranges inside the item's `label`. */
	ranges: readonly CueMatchRange[];
	/** Position of the item on screen, counted across groups. */
	rank: number;
};

/** Immutable state snapshot exposed to React via `useSyncExternalStore`. */
export type CueSnapshot = {
	/** Whether the command surface (e.g. dialog) is currently open. */
	open: boolean;
	/** Current search query typed into the input. */
	query: string;
	/** Whether an async source is currently loading results. */
	loading: boolean;
	/** Currently highlighted item identifier, or `undefined` when no selectable item is visible. */
	activeId: string | undefined;
	/** Stack of nested pages. Empty array represents the root view. */
	pages: readonly CuePageEntry[];
	/** Active page identifier (`pages.at(-1)?.id`), or `undefined` on the root page. */
	activePageId: string | undefined;
	/** Visible item IDs for the current page and query, in the order they appear on screen. */
	visibleIds: readonly string[];
	/** Per-item match metadata (score and highlight ranges) for visible items. */
	matches: ReadonlyMap<string, CueMatchEntry>;
	/** Set of group IDs that currently have at least one visible item (or `forceMount`). */
	visibleGroups: ReadonlySet<string>;
	/** Whether a query is narrowing the list, so items and groups are sorted by relevance. */
	filtering: boolean;
	/** Position of each visible group on screen: the rank of its best item. */
	groupRanks: ReadonlyMap<string, number>;
	/** Total number of visible items. */
	filteredCount: number;
};

/** Configuration options for `createCueStore`. */
export type CueStoreOptions = {
	/** Initial open state. Defaults to `false`. */
	defaultOpen?: boolean | undefined;
	/** Initial search query. Defaults to `""`. */
	defaultQuery?: string | undefined;
	/** Whether keyboard navigation wraps from last item to first and vice versa. Defaults to `true`. */
	loop?: boolean | undefined;
	/** Enable client-side filtering. Set to `false` when filtering on a server or externally. Defaults to `true`. */
	shouldFilter?: boolean | undefined;
	/** Custom scoring and matching function. Defaults to `defaultFilter`. */
	filter?: CueFilter | undefined;
	/** Callback fired whenever `open` changes. */
	onOpenChange?: ((open: boolean) => void) | undefined;
	/** Callback fired whenever `query` changes. */
	onQueryChange?: ((query: string) => void) | undefined;
	/** Callback fired whenever `activeId` changes. */
	onActiveChange?: ((activeId: string | undefined) => void) | undefined;
};

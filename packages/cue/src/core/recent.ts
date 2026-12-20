/** A command someone has used. */
export type CueRecentEntry = {
	/** The item's `id`, or its `label` when it has none. */
	key: string;
	/** How many times it was used. */
	count: number;
	/** When it was last used, in milliseconds. */
	last: number;
};

/** Used commands kept in `localStorage`, newest first. */
export type RecentStorage = {
	subscribe(listener: () => void): () => void;
	get(): readonly CueRecentEntry[];
	add(key: string): void;
};

const MAX_ENTRIES = 50;
const HALF_LIFE_MS = 7 * 24 * 60 * 60 * 1000;
const EMPTY: readonly CueRecentEntry[] = [];

function isEntry(value: unknown): value is CueRecentEntry {
	if (typeof value !== "object" || value === null) return false;
	const entry = value as Partial<Record<keyof CueRecentEntry, unknown>>;
	return (
		typeof entry.key === "string" &&
		typeof entry.count === "number" &&
		typeof entry.last === "number"
	);
}

function parse(raw: string | null): readonly CueRecentEntry[] {
	if (raw === null) return EMPTY;
	try {
		const value: unknown = JSON.parse(raw);
		return Array.isArray(value) ? value.filter(isEntry) : EMPTY;
	} catch {
		return EMPTY;
	}
}

function createRecentStorage(storageKey: string): RecentStorage {
	const listeners = new Set<() => void>();
	let entries: readonly CueRecentEntry[] | undefined;

	// Storage can be blocked, e.g. in a private window. The list then lasts until the page closes.
	const read = (): readonly CueRecentEntry[] => {
		try {
			return parse(window.localStorage.getItem(storageKey));
		} catch {
			return EMPTY;
		}
	};
	const emit = (): void => {
		for (const listener of listeners) listener();
	};
	const onStorage = (event: StorageEvent): void => {
		if (event.key !== storageKey && event.key !== null) return;
		entries = read();
		emit();
	};

	return {
		subscribe(listener) {
			if (listeners.size === 0) window.addEventListener("storage", onStorage);
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
				if (listeners.size === 0) window.removeEventListener("storage", onStorage);
			};
		},
		get() {
			entries ??= read();
			return entries;
		},
		add(key) {
			const current = this.get();
			const previous = current.find((entry) => entry.key === key);
			entries = [
				{ key, count: (previous?.count ?? 0) + 1, last: Date.now() },
				...current.filter((entry) => entry !== previous),
			].slice(0, MAX_ENTRIES);
			try {
				window.localStorage.setItem(storageKey, JSON.stringify(entries));
			} catch {
				// Kept in memory only.
			}
			emit();
		},
	};
}

const storages = new Map<string, RecentStorage>();

/** Returns the list for a storage key; palettes with the same key share it. */
export function recentStorage(storageKey: string): RecentStorage {
	let storage = storages.get(storageKey);
	if (!storage) {
		storage = createRecentStorage(storageKey);
		storages.set(storageKey, storage);
	}
	return storage;
}

/** How much each command moves up in search, from `0` to `1`: used often, and lately. */
export function recentBoosts(entries: readonly CueRecentEntry[]): ReadonlyMap<string, number> {
	const now = Date.now();
	return new Map(
		entries.map(({ key, count, last }) => {
			const weight = count * 0.5 ** (Math.max(0, now - last) / HALF_LIFE_MS);
			return [key, weight / (weight + 1)];
		}),
	);
}

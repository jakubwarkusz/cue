"use client";

import {
	type HTMLAttributes,
	type ReactElement,
	type ReactNode,
	useEffect,
	useSyncExternalStore,
} from "react";

import { type CueRecentEntry, recentBoosts, recentStorage } from "../core/recent.js";
import { RecentContext, useCueContext, useCueSnapshot } from "./context.js";
import { CueGroup } from "./group.js";
import { CueItem } from "./item.js";

/** Props for `<Cue.Recent>`. */
export type CueRecentProps = Omit<HTMLAttributes<HTMLDivElement>, "id" | "children"> & {
	/**
	 * Heading above the items.
	 * @default "Recent"
	 */
	heading?: ReactNode | undefined;
	/**
	 * How many items to show.
	 * @default 3
	 */
	limit?: number | undefined;
	/**
	 * Key in `localStorage`. Give each palette its own to keep their lists apart.
	 * @default "cue-recent"
	 */
	storageKey?: string | undefined;
};

const EMPTY_ENTRIES: readonly CueRecentEntry[] = [];
const getServerEntries = (): readonly CueRecentEntry[] => EMPTY_ENTRIES;

/**
 * The commands used last, as a group at the top of the list. Shows while the query is empty,
 * and moves commands that are used often a little higher in search.
 */
export function CueRecent({
	heading = "Recent",
	limit = 3,
	storageKey = "cue-recent",
	...rest
}: CueRecentProps): ReactElement | null {
	const { store, itemContents } = useCueContext("Cue.Recent");
	const snap = useCueSnapshot();
	const storage = recentStorage(storageKey);
	const entries = useSyncExternalStore(storage.subscribe, storage.get, getServerEntries);

	useEffect(() => store.subscribeSelect((key) => storage.add(key)), [store, storage]);

	useEffect(() => {
		store.setBoosts(recentBoosts(entries));
	}, [store, entries]);
	useEffect(() => () => store.setBoosts(new Map()), [store]);

	if (snap.query.trim() !== "" || snap.activePageId !== undefined) return null;

	// Commands that no longer exist, or sit on another page, are skipped.
	const recent = entries
		.flatMap(({ key }) => {
			const content = itemContents.get(key);
			const record = content && store.getItem(content.id);
			return record && !record.disabled && snap.matches.has(record.id)
				? [{ content, record }]
				: [];
		})
		.slice(0, limit);
	if (recent.length === 0) return null;

	return (
		<RecentContext value={true}>
			<CueGroup heading={heading} data-cue-recent="" {...rest}>
				{recent.map(({ content, record }) => (
					<CueItem
						key={record.id}
						{...content.props}
						id={`recent-${record.id}`}
						label={record.label}
						closeOnSelect={false}
						onSelect={() => store.getItem(record.id)?.onSelect?.()}
					/>
				))}
			</CueGroup>
		</RecentContext>
	);
}

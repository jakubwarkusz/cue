"use client";

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- ARIA listbox group container */

import {
	type HTMLAttributes,
	type ReactElement,
	type ReactNode,
	useContext,
	useEffect,
	useId,
} from "react";

import {
	GroupContext,
	isAwaitingItems,
	PageContext,
	useCueContext,
	useCueSnapshot,
} from "./context.js";

/** Props for `<Cue.Group>`. */
export type CueGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "id"> & {
	children: ReactNode;
	/** Optional visible heading rendered above the group's items. */
	heading?: ReactNode | undefined;
	/** Stable identifier for the group. Auto-generated when omitted. */
	id?: string | undefined;
	/** Keep the group rendered even when all its items are filtered out. */
	forceMount?: boolean | undefined;
};

/**
 * Logical section of command items that automatically hides when none of its
 * children match the active query.
 */
export function CueGroup({
	children,
	heading,
	id: explicitId,
	forceMount,
	style,
	...rest
}: CueGroupProps): ReactElement {
	const autoId = useId();
	const groupId = explicitId ?? autoId;
	const headingId = `${groupId}-heading`;

	const { store } = useCueContext("Cue.Group");
	const pageId = useContext(PageContext);
	const snap = useCueSnapshot();

	const headingText = typeof heading === "string" ? heading : undefined;

	useEffect(() => {
		return store.registerGroup({
			id: groupId,
			heading: headingText,
			pageId,
			forceMount,
		});
	}, [store, groupId, headingText, pageId, forceMount]);

	const isVisible =
		snap.visibleGroups.has(groupId) ||
		forceMount === true ||
		isAwaitingItems(store, snap, pageId);

	// The group with the best match comes first while a query narrows the list.
	const rank = snap.filtering ? snap.groupRanks.get(groupId) : undefined;

	return (
		<GroupContext value={groupId}>
			<div
				role="group"
				aria-labelledby={heading ? headingId : undefined}
				hidden={!isVisible}
				data-cue-group=""
				data-hidden={isVisible ? undefined : ""}
				style={rank === undefined ? style : { order: rank, ...style }}
				{...rest}
			>
				{heading && (
					<div id={headingId} data-cue-group-heading="">
						{heading}
					</div>
				)}
				<div data-cue-group-items="">{children}</div>
			</div>
		</GroupContext>
	);
}

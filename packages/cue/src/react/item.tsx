"use client";

/* oxlint-disable jsx-a11y/prefer-tag-over-role, jsx-a11y/click-events-have-key-events -- ARIA listbox option; keyboard navigation is handled on the combobox input */

import {
	type HTMLAttributes,
	type MouseEvent,
	type ReactElement,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useId,
	useMemo,
	useRef,
} from "react";

import {
	getItemDomId,
	GroupContext,
	ItemContext,
	type ItemContextValue,
	PageContext,
	RecentContext,
	useCueContext,
	useCueSnapshot,
} from "./context.js";
import { hotkeyAria, hotkeyKeys, parseHotkey } from "./dom/hotkeys.js";
import { UiGlyph } from "./key-icons.js";
import { CueShortcut } from "./primitives.js";

/** Props for `<Cue.Item>`. */
export type CueItemProps = Omit<HTMLAttributes<HTMLDivElement>, "id" | "onSelect"> & {
	children?: ReactNode | undefined;
	/** Stable identifier for the item. Auto-generated when omitted. */
	id?: string | undefined;
	/** Explicit display label used for scoring and `<Cue.Highlight>`. Falls back to string `children`. */
	label?: string | undefined;
	/** Additional search aliases matched alongside `label`. */
	keywords?: readonly string[] | undefined;
	/** Prevents selection and skips the item during keyboard navigation. */
	disabled?: boolean | undefined;
	/** Always keep the item visible regardless of the current search query. */
	forceMount?: boolean | undefined;
	/**
	 * Tie-breaker priority when scores are equal.
	 * @default 0
	 */
	priority?: number | undefined;
	/** Callback invoked when the item is selected via click or `Enter`. */
	onSelect?: (() => void) | undefined;
	/**
	 * Keys that run the item from anywhere on the page, also drawn at its end, e.g. `"mod+shift+c"`.
	 * `mod` is Command on Apple devices and Control elsewhere. To use them while a dialog is
	 * closed, set `keepMounted` on it.
	 */
	shortcut?: string | undefined;
	/** Close the enclosing `<Cue.Dialog>` after selection (skipped automatically if `onSelect` pushes a page). Defaults to `true` inside a dialog. */
	closeOnSelect?: boolean | undefined;
	/**
	 * Show an Enter key at the end of the item while it is active.
	 * @default true
	 */
	enterHint?: boolean | undefined;
};

/**
 * Interactive command option registered directly in the Cue store without
 * reading `textContent` from the DOM.
 */
export function CueItem({
	children,
	id: explicitId,
	label: explicitLabel,
	keywords,
	disabled = false,
	forceMount,
	priority,
	onSelect,
	closeOnSelect,
	enterHint = true,
	shortcut,
	onClick,
	onMouseMove,
	style,
	...rest
}: CueItemProps): ReactElement | null {
	const autoId = useId();
	const itemId = explicitId ?? autoId;
	const label = explicitLabel ?? (typeof children === "string" ? children : "");

	const {
		store,
		itemIdPrefix,
		inDialog,
		itemElements,
		itemContents,
		lastPointerRef,
		hoveredIdRef,
	} = useCueContext("Cue.Item");
	const pageId = useContext(PageContext);
	const groupId = useContext(GroupContext);
	const isRepeat = useContext(RecentContext);
	// Ids made by React change between renders of the app, so those items go by their label.
	const recentKey = isRepeat ? undefined : (explicitId ?? (label === "" ? undefined : label));
	const snap = useCueSnapshot();

	const onSelectRef = useRef(onSelect);
	useEffect(() => {
		onSelectRef.current = onSelect;
	}, [onSelect]);

	const shouldClose = closeOnSelect ?? inDialog;

	// Inline arrays (`keywords={["a", "b"]}`) get a new identity on every render.
	// Keying on the contents keeps registration from re-running, which would
	// commit a new snapshot, re-render the item and loop.
	const keywordsKey = keywords ? JSON.stringify(keywords) : undefined;
	const stableKeywords = useMemo<readonly string[] | undefined>(
		() => (keywordsKey === undefined ? undefined : JSON.parse(keywordsKey)),
		[keywordsKey],
	);

	const handleSelect = useCallback(() => {
		if (disabled) return;
		if (recentKey !== undefined) store.notifySelect(recentKey);
		const pagesBefore = store.getSnapshot().pages;
		onSelectRef.current?.();
		if (store.getSnapshot().pages !== pagesBefore) {
			// The item opened a page, so keep the dialog open, or open it for a shortcut.
			if (inDialog) store.setOpen(true);
		} else if (shouldClose) {
			store.setOpen(false);
		}
	}, [disabled, shouldClose, inDialog, recentKey, store]);

	// Runs before the registration below, so the content is there when the list updates.
	useEffect(() => {
		if (recentKey === undefined) return;
		itemContents.set(recentKey, {
			id: itemId,
			props: { ...rest, style, children, shortcut, enterHint },
		});
	});
	useEffect(() => {
		if (recentKey === undefined) return;
		return () => {
			if (itemContents.get(recentKey)?.id === itemId) itemContents.delete(recentKey);
		};
	}, [itemContents, recentKey, itemId]);

	useEffect(() => {
		return store.registerItem({
			id: itemId,
			label,
			keywords: stableKeywords,
			groupId,
			pageId,
			disabled,
			forceMount,
			priority,
			onSelect: handleSelect,
			shortcut: isRepeat ? undefined : shortcut,
			recentKey,
		});
	}, [
		store,
		itemId,
		label,
		stableKeywords,
		groupId,
		pageId,
		disabled,
		forceMount,
		priority,
		handleSelect,
		shortcut,
		isRepeat,
		recentKey,
	]);

	const assignRef = useCallback(
		(node: HTMLDivElement | null) => {
			if (node) {
				itemElements.set(itemId, node);
			} else {
				itemElements.delete(itemId);
			}
		},
		[itemElements, itemId],
	);

	const itemContextValue = useMemo<ItemContextValue>(
		() => ({ id: itemId, label }),
		[itemId, label],
	);

	// An item the store doesn't know yet has only just rendered: with no query it will show.
	const isVisible =
		snap.matches.has(itemId) ||
		(store.getItem(itemId) === undefined &&
			snap.query.trim() === "" &&
			pageId === snap.activePageId);
	if (!isVisible) return null;

	const isActive = snap.activeId === itemId;
	// Sorted by relevance while a query narrows the list; otherwise the JSX order stands.
	const rank = snap.filtering ? snap.matches.get(itemId)?.rank : undefined;

	const hotkey = shortcut === undefined ? undefined : parseHotkey(shortcut);

	const handleMouseMove = (event: MouseEvent<HTMLDivElement>): void => {
		onMouseMove?.(event);
		if (disabled) return;
		// Ignore synthetic mousemove fired when keyboard navigation scrolls an item under a stationary pointer.
		const prev = lastPointerRef.current;
		if (prev.x === event.clientX && prev.y === event.clientY) return;
		lastPointerRef.current = { x: event.clientX, y: event.clientY };
		if (!isActive) {
			hoveredIdRef.current = itemId;
			store.setActiveId(itemId);
		}
	};

	const handleClick = (event: MouseEvent<HTMLDivElement>): void => {
		onClick?.(event);
		if (event.defaultPrevented || disabled) return;
		handleSelect();
	};

	return (
		<ItemContext value={itemContextValue}>
			<div
				ref={assignRef}
				id={getItemDomId(itemIdPrefix, itemId)}
				role="option"
				tabIndex={-1}
				aria-selected={isActive}
				aria-disabled={disabled || undefined}
				aria-keyshortcuts={hotkey ? hotkeyAria(hotkey) : undefined}
				data-cue-item=""
				data-active={isActive ? "" : undefined}
				data-disabled={disabled ? "" : undefined}
				onMouseMove={handleMouseMove}
				onClick={handleClick}
				style={rank === undefined ? style : { order: rank, ...style }}
				{...rest}
			>
				{children ?? label}
				{hotkey ? <CueShortcut keys={hotkeyKeys(hotkey)} /> : null}
				{enterHint && !disabled ? (
					<span aria-hidden="true" data-cue-item-enter="">
						<UiGlyph name="enter" />
					</span>
				) : null}
			</div>
		</ItemContext>
	);
}

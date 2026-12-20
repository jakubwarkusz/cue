"use client";

/* oxlint-disable jsx-a11y/prefer-tag-over-role, jsx-a11y/no-static-element-interactions -- custom modal dialog portal with backdrop click dismissal */

import {
	type HTMLAttributes,
	type MouseEvent,
	type ReactElement,
	type ReactNode,
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";

import { useCueContext, useCueSnapshot } from "./context.js";
import { isComposing } from "./dom/composition.js";
import { captureFocusRestore, trapFocusKeyDown } from "./dom/focus.js";
import { matchesKey } from "./dom/hotkeys.js";
import { lockBodyScroll } from "./dom/scroll-lock.js";
import { attachSheetDrag } from "./dom/sheet-drag.js";
import { observeVisualViewport } from "./dom/viewport.js";
import { CueRoot, type CueRootProps } from "./root.js";

/** Props for `<Cue.Dialog>`. */
export type CueDialogProps = Omit<CueRootProps, "inDialog"> & {
	children: ReactNode;
	/**
	 * Global keyboard shortcut paired with Cmd/Ctrl (e.g. `"k"`). Pass `false` to disable.
	 * @default "k"
	 */
	shortcut?: string | false | undefined;
	/**
	 * Portal mount target.
	 * @default document.body
	 */
	container?: HTMLElement | null | undefined;
	/**
	 * Close when clicking the backdrop overlay.
	 * @default true
	 */
	closeOnBackdropClick?: boolean | undefined;
	/**
	 * Reset query and nested pages when the dialog closes.
	 * @default true
	 */
	resetOnClose?: boolean | undefined;
	/**
	 * Dock the dialog as a bottom sheet on small viewports.
	 * @default false
	 */
	mobileSheet?: boolean | undefined;
	/**
	 * Keep the contents in the page, hidden, while the dialog is closed. Item shortcuts need it
	 * to work then.
	 * @default false
	 */
	keepMounted?: boolean | undefined;
	/** Props forwarded to the backdrop overlay element. */
	overlayProps?: HTMLAttributes<HTMLDivElement> | undefined;
};

type DialogSurfaceProps = {
	children: ReactNode;
	label: string;
	shortcut: string | false;
	container: HTMLElement | null | undefined;
	closeOnBackdropClick: boolean;
	resetOnClose: boolean;
	mobileSheet: boolean;
	keepMounted: boolean;
	overlayProps: HTMLAttributes<HTMLDivElement> | undefined;
	dialogProps: HTMLAttributes<HTMLDivElement>;
};

const subscribeToNothing = (): (() => void) => () => {};

/** What the person used last, keys or a pointer. */
let lastInput: "keyboard" | "pointer" = "pointer";
const noteKeyboard = (): void => {
	lastInput = "keyboard";
};
const notePointer = (): void => {
	lastInput = "pointer";
};

function DialogSurface({
	children,
	label,
	shortcut,
	container,
	closeOnBackdropClick,
	resetOnClose,
	mobileSheet,
	keepMounted,
	overlayProps,
	dialogProps,
}: DialogSurfaceProps): ReactElement | null {
	const { store, inputRef } = useCueContext("Cue.Dialog");
	const snap = useCueSnapshot();
	// Portals have no server markup, so wait until hydration is done.
	const isClient = useSyncExternalStore(
		subscribeToNothing,
		() => true,
		() => false,
	);
	const overlayRef = useRef<HTMLDivElement | null>(null);
	const panelRef = useRef<HTMLDivElement | null>(null);

	// Opened from the keyboard, the dialog shows at once: a shortcut used all day should not wait.
	const [seenOpen, setSeenOpen] = useState(snap.open);
	const [instant, setInstant] = useState(false);
	if (snap.open !== seenOpen) {
		setSeenOpen(snap.open);
		setInstant(snap.open && lastInput === "keyboard");
	}

	useEffect(() => {
		window.addEventListener("keydown", noteKeyboard, true);
		window.addEventListener("pointerdown", notePointer, true);
		return () => {
			window.removeEventListener("keydown", noteKeyboard, true);
			window.removeEventListener("pointerdown", notePointer, true);
		};
	}, []);

	useEffect(() => {
		if (shortcut === false) return;
		const key = shortcut.toLowerCase();

		const onKeyDown = (event: KeyboardEvent): void => {
			if (matchesKey(event, key) && (event.metaKey || event.ctrlKey) && !event.altKey) {
				event.preventDefault();
				store.toggleOpen();
			}
		};

		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [store, shortcut]);

	useEffect(() => {
		if (!snap.open) return;

		const restoreFocus = captureFocusRestore();
		const unlockScroll = lockBodyScroll();
		const stopViewport = overlayRef.current
			? observeVisualViewport(overlayRef.current)
			: () => {};
		const stopSheetDrag =
			mobileSheet && panelRef.current && overlayRef.current
				? attachSheetDrag(panelRef.current, overlayRef.current, () => store.setOpen(false))
				: () => {};

		// Focus the input on open so the user can type immediately without scrolling the page.
		const rafId = window.requestAnimationFrame(() => {
			if (inputRef.current) {
				inputRef.current.focus({ preventScroll: true });
			} else {
				panelRef.current?.focus({ preventScroll: true });
			}
		});

		const onKeyDown = (event: KeyboardEvent): void => {
			if (event.key === "Escape" && !isComposing(event)) {
				event.preventDefault();
				store.setOpen(false);
				return;
			}
			if (panelRef.current) {
				trapFocusKeyDown(event, panelRef.current);
			}
		};

		window.addEventListener("keydown", onKeyDown);

		return () => {
			window.cancelAnimationFrame(rafId);
			window.removeEventListener("keydown", onKeyDown);
			stopSheetDrag();
			stopViewport();
			unlockScroll();
			restoreFocus();
			if (resetOnClose) {
				store.resetPages();
			}
		};
	}, [snap.open, store, inputRef, resetOnClose, mobileSheet]);

	if ((!snap.open && !keepMounted) || !isClient) {
		return null;
	}

	const handleOverlayMouseDown = (event: MouseEvent<HTMLDivElement>): void => {
		overlayProps?.onMouseDown?.(event);
		if (closeOnBackdropClick && event.target === event.currentTarget) {
			store.setOpen(false);
		}
	};

	const target = container ?? document.body;
	const state = snap.open ? "open" : "closed";

	return createPortal(
		<div
			{...overlayProps}
			ref={overlayRef}
			data-cue-overlay=""
			data-state={state}
			data-instant={instant ? "" : undefined}
			hidden={!snap.open}
			data-mobile-sheet={mobileSheet ? "" : undefined}
			onMouseDown={handleOverlayMouseDown}
		>
			<div
				{...dialogProps}
				ref={panelRef}
				role="dialog"
				aria-modal="true"
				aria-label={label}
				tabIndex={-1}
				data-cue-dialog=""
				data-state={state}
			>
				{mobileSheet && (
					<div aria-hidden="true" data-cue-sheet-handle="">
						<span data-cue-sheet-pill="" />
					</div>
				)}
				{children}
			</div>
		</div>,
		target,
	);
}

/**
 * Zero-dependency modal command palette dialog with `⌘K` / `Ctrl+K` shortcut,
 * focus trapping, body scroll locking, and mobile `visualViewport` adaptation.
 */
export function CueDialog({
	children,
	label = "Command menu",
	shortcut = "k",
	container,
	closeOnBackdropClick = true,
	resetOnClose = true,
	mobileSheet = false,
	keepMounted = false,
	overlayProps,
	store,
	open,
	defaultOpen,
	onOpenChange,
	query,
	defaultQuery,
	onQueryChange,
	onActiveChange,
	loop,
	shouldFilter,
	filter,
	loading,
	...dialogProps
}: CueDialogProps): ReactElement {
	return (
		<CueRoot
			store={store}
			open={open}
			defaultOpen={defaultOpen}
			onOpenChange={onOpenChange}
			query={query}
			defaultQuery={defaultQuery}
			onQueryChange={onQueryChange}
			onActiveChange={onActiveChange}
			loop={loop}
			shouldFilter={shouldFilter}
			filter={filter}
			loading={loading}
			inDialog
		>
			<DialogSurface
				label={label}
				shortcut={shortcut}
				container={container}
				closeOnBackdropClick={closeOnBackdropClick}
				resetOnClose={resetOnClose}
				mobileSheet={mobileSheet}
				keepMounted={keepMounted}
				overlayProps={overlayProps}
				dialogProps={dialogProps}
			>
				{children}
			</DialogSurface>
		</CueRoot>
	);
}

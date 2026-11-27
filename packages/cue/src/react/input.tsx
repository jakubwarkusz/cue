"use client";

import {
	type ChangeEvent,
	type InputHTMLAttributes,
	type KeyboardEvent,
	type ReactElement,
	useCallback,
} from "react";

import { getItemDomId, useCueContext, useCueSnapshot } from "./context.js";

/** Props for `<Cue.Input>`. */
export type CueInputProps = Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"value" | "onChange" | "role"
> & {
	/** Optional callback invoked when the input text changes. */
	onValueChange?: ((value: string) => void) | undefined;
	/** Pop the top nested page when pressing `Backspace` on an empty input. Defaults to `true`. */
	popPageOnBackspace?: boolean | undefined;
};

/**
 * Accessible combobox input driving Cue search, keyboard navigation, and
 * nested page backtracking.
 */
export function CueInput({
	onValueChange,
	popPageOnBackspace = true,
	onKeyDown,
	placeholder = "Type a command or search...",
	...rest
}: CueInputProps): ReactElement {
	const { store, listId, inputId, itemIdPrefix, inputRef } = useCueContext("Cue.Input");
	const snap = useCueSnapshot();

	const assignRef = useCallback(
		(node: HTMLInputElement | null) => {
			inputRef.current = node;
		},
		[inputRef],
	);

	const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
		const next = event.target.value;
		store.setQuery(next);
		onValueChange?.(next);
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
		onKeyDown?.(event);
		if (event.defaultPrevented) return;

		if (event.key === "ArrowDown" || (event.ctrlKey && event.key === "n")) {
			event.preventDefault();
			store.move(1);
			return;
		}
		if (event.key === "ArrowUp" || (event.ctrlKey && event.key === "p")) {
			event.preventDefault();
			store.move(-1);
			return;
		}
		if (event.key === "Home") {
			event.preventDefault();
			store.first();
			return;
		}
		if (event.key === "End") {
			event.preventDefault();
			store.last();
			return;
		}
		if (event.key === "Enter") {
			if (snap.activeId !== undefined) {
				event.preventDefault();
				store.selectActive();
			}
			return;
		}
		if (
			popPageOnBackspace &&
			event.key === "Backspace" &&
			snap.query.length === 0 &&
			snap.pages.length > 0
		) {
			event.preventDefault();
			store.popPage();
		}
	};

	const activeDescendant =
		snap.activeId === undefined ? undefined : getItemDomId(itemIdPrefix, snap.activeId);

	return (
		<input
			ref={assignRef}
			id={inputId}
			type="text"
			role="combobox"
			aria-expanded={snap.open || snap.filteredCount > 0}
			aria-controls={listId}
			aria-activedescendant={activeDescendant}
			aria-autocomplete="list"
			autoComplete="off"
			autoCorrect="off"
			spellCheck={false}
			placeholder={placeholder}
			value={snap.query}
			onChange={handleChange}
			onKeyDown={handleKeyDown}
			data-cue-input=""
			{...rest}
		/>
	);
}

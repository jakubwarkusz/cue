import { isComposing } from "./composition.js";

/** A shortcut such as `"mod+shift+c"`, split into its parts. */
export type Hotkey = {
	/** Command on Apple devices, Control elsewhere. */
	mod: boolean;
	meta: boolean;
	ctrl: boolean;
	alt: boolean;
	shift: boolean;
	/** The key as `KeyboardEvent.key` reports it, in lowercase. */
	key: string;
};

type Modifier = Exclude<keyof Hotkey, "key">;

const MODIFIERS: Readonly<Record<string, Modifier>> = {
	mod: "mod",
	cmd: "meta",
	command: "meta",
	meta: "meta",
	ctrl: "ctrl",
	control: "ctrl",
	alt: "alt",
	option: "alt",
	shift: "shift",
};

const KEY_NAMES: Readonly<Record<string, string>> = {
	esc: "escape",
	return: "enter",
	space: " ",
	plus: "+",
	up: "arrowup",
	down: "arrowdown",
	left: "arrowleft",
	right: "arrowright",
};

/** Whether the device uses Apple's modifier keys. */
export function isApple(): boolean {
	return typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
}

/** Parses `"mod+shift+c"`. Returns `undefined` when there is no key besides the modifiers. */
export function parseHotkey(shortcut: string): Hotkey | undefined {
	const hotkey: Hotkey = {
		mod: false,
		meta: false,
		ctrl: false,
		alt: false,
		shift: false,
		key: "",
	};
	for (const part of shortcut.toLowerCase().split("+")) {
		const name = part.trim();
		if (name === "") continue;
		const modifier = MODIFIERS[name];
		if (modifier) hotkey[modifier] = true;
		else hotkey.key = KEY_NAMES[name] ?? name;
	}
	return hotkey.key === "" ? undefined : hotkey;
}

/**
 * Matches a key by what it types. Layouts without Latin letters, such as Cyrillic or Greek,
 * type something else, and so does Option on a Mac; those match by the place on the keyboard.
 */
export function matchesKey(event: KeyboardEvent, key: string): boolean {
	const typed = event.key.toLowerCase();
	if (typed === key) return true;
	if (/^[a-z]$/.test(key)) {
		const typesNoLatin = typed.length === 1 && typed > "\u007f";
		return (typesNoLatin || event.altKey) && event.code === `Key${key.toUpperCase()}`;
	}
	// Shift, and the French layout, turn digits into symbols.
	return /^\d$/.test(key) && event.code === `Digit${key}`;
}

function isEditable(event: KeyboardEvent): boolean {
	const target = event.composedPath()[0] ?? event.target;
	if (!(target instanceof HTMLElement)) return false;
	return target.isContentEditable || target.matches("input, textarea, select");
}

/** Whether the key press is this shortcut and isn't meant for something else. */
export function matchesHotkey(event: KeyboardEvent, hotkey: Hotkey): boolean {
	if (event.defaultPrevented || event.repeat || isComposing(event)) return false;

	const apple = isApple();
	// AltGr reports Control and Alt, but it is there to type letters such as ć.
	if (!apple && event.getModifierState("AltGraph")) return false;

	if (event.metaKey !== (hotkey.meta || (hotkey.mod && apple))) return false;
	if (event.ctrlKey !== (hotkey.ctrl || (hotkey.mod && !apple))) return false;
	if (event.altKey !== hotkey.alt) return false;

	// Whether a symbol needs Shift depends on the layout, so `/` and `?` work either way.
	const isSymbol = hotkey.key.length === 1 && !/[\p{L}\p{N}\s]/u.test(hotkey.key);
	if (event.shiftKey !== hotkey.shift && (hotkey.shift || !isSymbol)) return false;

	// A key on its own is a character while someone is typing.
	const isPlain = !event.metaKey && !event.ctrlKey && !event.altKey;
	if (isPlain && isEditable(event)) return false;

	return matchesKey(event, hotkey.key);
}

/** Keys to draw for a shortcut, in the order each platform lists them. */
export function hotkeyKeys(hotkey: Hotkey): string[] {
	const keys: string[] = [];
	if (hotkey.ctrl) keys.push("ctrl");
	if (hotkey.alt) keys.push("alt");
	if (hotkey.mod && !isApple()) keys.unshift("mod");
	if (hotkey.shift) keys.push("shift");
	if (hotkey.mod && isApple()) keys.push("mod");
	if (hotkey.meta) keys.push("cmd");
	const key = hotkey.key.startsWith("arrow") ? hotkey.key.slice(5) : hotkey.key;
	keys.push(key === " " ? "Space" : key.length === 1 ? key.toUpperCase() : key);
	return keys;
}

/** The shortcut in the format of `aria-keyshortcuts`. */
export function hotkeyAria(hotkey: Hotkey): string {
	const apple = isApple();
	const parts: string[] = [];
	if (hotkey.meta || (hotkey.mod && apple)) parts.push("Meta");
	if (hotkey.ctrl || (hotkey.mod && !apple)) parts.push("Control");
	if (hotkey.alt) parts.push("Alt");
	if (hotkey.shift) parts.push("Shift");
	parts.push(hotkey.key === " " ? "Space" : hotkey.key === "+" ? "Plus" : hotkey.key);
	return parts.join("+");
}

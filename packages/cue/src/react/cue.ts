"use client";

import { CueBreadcrumbs } from "./breadcrumbs.js";
import { CueDialog } from "./dialog.js";
import { CueGroup } from "./group.js";
import { CueHighlight } from "./highlight.js";
import { CueInput } from "./input.js";
import { CueItem } from "./item.js";
import { CueList } from "./list.js";
import { CuePage } from "./page.js";
import {
	CueEmpty,
	CueFooter,
	CueIcon,
	CueLoading,
	CueSeparator,
	CueShortcut,
} from "./primitives.js";
import { CueRecent } from "./recent.js";
import { CueRoot } from "./root.js";

/** Compound namespace exposing all `@wrksz/cue` React primitives. */
export const Cue: {
	readonly Root: typeof CueRoot;
	readonly Dialog: typeof CueDialog;
	readonly Input: typeof CueInput;
	readonly List: typeof CueList;
	readonly Group: typeof CueGroup;
	readonly Item: typeof CueItem;
	readonly Recent: typeof CueRecent;
	readonly Page: typeof CuePage;
	readonly Breadcrumbs: typeof CueBreadcrumbs;
	readonly Highlight: typeof CueHighlight;
	readonly Empty: typeof CueEmpty;
	readonly Loading: typeof CueLoading;
	readonly Separator: typeof CueSeparator;
	readonly Shortcut: typeof CueShortcut;
	readonly Icon: typeof CueIcon;
	readonly Footer: typeof CueFooter;
} = {
	Root: CueRoot,
	Dialog: CueDialog,
	Input: CueInput,
	List: CueList,
	Group: CueGroup,
	Item: CueItem,
	Recent: CueRecent,
	Page: CuePage,
	Breadcrumbs: CueBreadcrumbs,
	Highlight: CueHighlight,
	Empty: CueEmpty,
	Loading: CueLoading,
	Separator: CueSeparator,
	Shortcut: CueShortcut,
	Icon: CueIcon,
	Footer: CueFooter,
};

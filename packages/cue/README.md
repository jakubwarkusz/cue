# @wrksz/cue

An opinionated, zero-dependency omnibar and command palette for React.

- **Zero dependencies**: built for React 18 and 19 with `useSyncExternalStore`.
- **No DOM scraping**: items register explicit labels, keywords, priorities, and page scopes.
- **Better UX out of the box**: smooth sliding active highlight, proportional scroll-edge fade, custom overlay scrollbar, fuzzy/token matching with `<Cue.Highlight />`, nested `<Cue.Page>` stacks with `Backspace` backtracking, and opt-in `mobileSheet`.
- **Headless or styled**: style `data-cue-*` attributes yourself or import `@wrksz/cue/styles.css` and tune `--cue-*` CSS variables.

## Install

```bash
pnpm add @wrksz/cue
```

## Quick start

```tsx
"use client";

import { Cue, useCue } from "@wrksz/cue";
import "@wrksz/cue/styles.css";

function ThemeItem() {
	const { pushPage } = useCue();
	return (
		<Cue.Item
			id="theme"
			label="Change theme"
			keywords={["dark", "light"]}
			onSelect={() => pushPage({ id: "theme", label: "Theme" })}
		>
			<Cue.Highlight />
		</Cue.Item>
	);
}

export function CommandMenu() {
	return (
		<Cue.Dialog>
			<Cue.Breadcrumbs rootLabel="Commands" />
			<Cue.Input placeholder="Type a command or search..." />
			<Cue.List>
				<Cue.Group heading="Actions">
					<ThemeItem />
					<Cue.Item id="copy" label="Copy link" onSelect={() => {}}>
						<Cue.Highlight />
						<Cue.Shortcut keys={["⌘", "C"]} />
					</Cue.Item>
				</Cue.Group>

				<Cue.Page id="theme">
					<Cue.Item id="light" label="Light" onSelect={() => {}} />
					<Cue.Item id="dark" label="Dark" onSelect={() => {}} />
				</Cue.Page>

				<Cue.Empty>No results found.</Cue.Empty>
			</Cue.List>
		</Cue.Dialog>
	);
}
```

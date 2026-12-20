<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./.github/images/banner-dark.webp">
  <img alt="The cue command palette: a search field, commands with icons and keyboard shortcuts grouped under headings, and a footer that names the keys" src="./.github/images/banner-light.webp">
</picture>

# @wrksz/cue

[![npm: @wrksz/cue](./.github/images/badges/npm.svg)](https://www.npmjs.com/package/@wrksz/cue)
[![docs: cue.wrksz.dev](./.github/images/badges/docs.svg)](https://cue.wrksz.dev)
[![changelog](./.github/images/badges/changelog.svg)](./CHANGELOG.md)
![react 18 and 19](./.github/images/badges/react.svg)
![typescript 5.9 or newer](./.github/images/badges/typescript.svg)

A command palette for React. It opens with <kbd>⌘</kbd> <kbd>K</kbd>, finds commands by a few letters of their name, and looks finished before you write any CSS. No runtime dependencies.

```bash
pnpm add @wrksz/cue
```

## A closer look

<table>
  <tr>
    <td width="33%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="./.github/images/search-dark.webp">
        <img alt="Typing chg finds Change theme and Changelog, with the matched letters brighter than the rest" src="./.github/images/search-light.webp">
      </picture>
    </td>
    <td width="33%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="./.github/images/pages-dark.webp">
        <img alt="A nested Theme page with Light and Dark, and a breadcrumb back to Commands" src="./.github/images/pages-light.webp">
      </picture>
    </td>
    <td width="33%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="./.github/images/sheet-dark.webp">
        <img alt="The palette as a bottom sheet on a phone, with a handle to drag it away" src="./.github/images/sheet-light.webp">
      </picture>
    </td>
  </tr>
  <tr>
    <td valign="top"><b>Fuzzy search.</b> <code>chg</code> finds <i>Change theme</i> and <i>Changelog</i>, and the letters that matched stand out.</td>
    <td valign="top"><b>Nested pages.</b> A command can open its own list. <kbd>Backspace</kbd> in an empty field goes back.</td>
    <td valign="top"><b>Bottom sheet.</b> With <code>mobileSheet</code>, phones get a sheet you can drag away.</td>
  </tr>
</table>

## Quick start

```tsx
"use client";

import { Cue, useCue } from "@wrksz/cue";
import "@wrksz/cue/styles.css";
import { LinkIcon, MoonIcon } from "./icons";

export function CommandMenu() {
	return (
		<Cue.Dialog mobileSheet keepMounted>
			<Cue.Breadcrumbs rootLabel="Commands" />
			<Cue.Input />
			<Cue.List>
				<Cue.Recent />
				<Cue.Group heading="Actions">
					<Cue.Item
						label="Copy link"
						shortcut="mod+shift+c"
						onSelect={() => navigator.clipboard.writeText(location.href)}
					>
						<Cue.Icon>
							<LinkIcon />
						</Cue.Icon>
						<Cue.Highlight />
					</Cue.Item>
					<ThemeItem />
				</Cue.Group>

				<Cue.Page id="theme">
					<Cue.Item label="Light" onSelect={() => setTheme("light")} />
					<Cue.Item label="Dark" onSelect={() => setTheme("dark")} />
				</Cue.Page>

				<Cue.Empty />
			</Cue.List>
			<Cue.Footer />
		</Cue.Dialog>
	);
}

function ThemeItem() {
	const { pushPage } = useCue();

	return (
		<Cue.Item
			label="Change theme"
			keywords={["dark", "light"]}
			onSelect={() => pushPage({ id: "theme", label: "Theme" })}
		>
			<Cue.Icon>
				<MoonIcon />
			</Cue.Icon>
			<Cue.Highlight />
		</Cue.Item>
	);
}

function setTheme(theme: "light" | "dark") {
	document.documentElement.className = theme;
}
```

Render `<CommandMenu />` once, for example in your layout. `LinkIcon` and `MoonIcon` stand for your own icons.

## The details

- **It speaks your language.** `lodz` finds _Łódź_ and `strasse` finds _Straße_. Typing with a Japanese, Chinese or Korean input method never runs a command by accident.
- **Item shortcuts.** `shortcut="mod+shift+c"` shows the keys on the item and runs it from anywhere on the page, on any keyboard layout.
- **Recent commands.** `<Cue.Recent />` lists the last commands used. Commands you use often rank higher in search.
- **You decide what is searched.** Items match on their `label` and `keywords`. Cue never reads text from the DOM.
- **The highlight slides** between rows instead of jumping, and stays still for people who prefer reduced motion.
- **The list shows there is more.** Its edges fade only as far as you can still scroll, and the scrollbar stays out of the way until you need it.
- **Touch screens get no keyboard hints.** The footer and the Enter key appear only where there are keys to press.
- **The keyboard doesn't cover it.** On phones the palette follows the visible part of the screen.
- **Focus goes where it should.** It stays inside while the palette is open and returns to where it was when it closes.
- **Your data, your filter.** Pass your own `filter`, or turn filtering off and show results from a server with a `loading` state.

| Key                                                        | Action                         |
| ---------------------------------------------------------- | ------------------------------ |
| <kbd>⌘</kbd> <kbd>K</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd>  | Open or close                  |
| <kbd>↑</kbd> <kbd>↓</kbd>                                  | Move between items             |
| <kbd>Ctrl</kbd> <kbd>P</kbd>, <kbd>Ctrl</kbd> <kbd>N</kbd> | Move up or down                |
| <kbd>Home</kbd> <kbd>End</kbd>                             | Jump to the first or last item |
| <kbd>Enter</kbd>                                           | Select                         |
| <kbd>Backspace</kbd> in an empty field                     | Go back one page               |
| <kbd>Esc</kbd>                                             | Close                          |

## Make it yours

The stylesheet runs on CSS variables. Two of them set the whole palette, because borders, muted text and the active row are mixed from the ink:

```css
:root {
	--cue-bg: #fcfcfc;
	--cue-ink: #171717;
}

.dark {
	--cue-bg: #161616;
	--cue-ink: #fafafa;
}
```

Or leave the stylesheet out and style the `data-cue-*` attributes yourself. [Styling](https://cue.wrksz.dev/docs/styling) lists every variable, part and state, and how to import it with Tailwind.

## Documentation

- [Introduction](https://cue.wrksz.dev/docs)
- [Components](https://cue.wrksz.dev/docs/components): every part and its props
- [Styling](https://cue.wrksz.dev/docs/styling): variables, dark mode and your own CSS
- [llms.txt](https://cue.wrksz.dev/llms.txt) for AI agents; the package also ships an `AGENTS.md`

## Development

```bash
pnpm install
pnpm build     # build the library
pnpm dev:docs  # run the docs site
pnpm verify    # format, lint, types, tests and builds
```

The library lives in [`packages/cue`](./packages/cue) and its docs in [`apps/docs`](./apps/docs).

## License

[MIT](./LICENSE)

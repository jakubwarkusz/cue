# @wrksz/cue

Guidance for AI agents and contributors integrating `@wrksz/cue`.

## Architecture

- **Zero runtime dependencies** (`react >= 18`, `react-dom >= 18` peer dependencies).
- **Data-driven registry**: `<Cue.Item>` registers `label`, `keywords`, `priority`, `disabled`, `forceMount`, and `pageId` directly in `CueStore` (`useSyncExternalStore`). Cue never reads `textContent` from the DOM.
- **Two styling layers**:
    1. Headless primitives with `data-cue-*` attributes (`Cue.Root`, `Cue.Dialog`, `Cue.Input`, `Cue.List`, `Cue.Group`, `Cue.Recent`, `Cue.Item`, `Cue.Icon`, `Cue.Page`, `Cue.Breadcrumbs`, `Cue.Highlight`, `Cue.Empty`, `Cue.Loading`, `Cue.Separator`, `Cue.Shortcut`, `Cue.Footer`).
    2. Optional opinionated stylesheet: `import "@wrksz/cue/styles.css"`. Customize by overriding `--cue-*` CSS custom properties (`--cue-bg`, `--cue-ink`, `--cue-surface`, `--cue-radius`, `--cue-scroll-fade`, etc.).

## Key rules

- Always pass `label` on `<Cue.Item>` when `children` is JSX (not a plain string). Use `<Cue.Highlight />` inside the item to render matched character highlights.
- Inside `<Cue.Dialog>`, selecting a leaf item closes the dialog automatically (`closeOnSelect` defaults to `true`), unless `onSelect` calls `pushPage(...)`, which keeps the dialog open.
- `<Cue.Item shortcut="mod+shift+c">` draws the keys and runs the item from anywhere on the page. `<Cue.Shortcut>` only draws. Items of a closed dialog need `<Cue.Dialog keepMounted>`.
- `<Cue.Recent />` at the top of `<Cue.List>` lists the commands used last. Give items a stable `id`.
- Mobile bottom sheet is opt-in: pass `<Cue.Dialog mobileSheet />`.
- Edge fade and overlay scrollbar on `<Cue.List>` are controlled via `fade` (`boolean | number`, default `true`) and `scrollbar` (`"auto" | "always" | "hidden"`, default `"auto"`).

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Cue, useCue } from "../../index.js";

afterEach(cleanup);

function ThemeOpener(): React.ReactElement {
	const { pushPage } = useCue();
	return (
		<Cue.Item
			id="theme"
			label="Change theme"
			onSelect={() => pushPage({ id: "theme", label: "Theme" })}
		/>
	);
}

describe("Cue.Dialog", () => {
	it("toggles open with Cmd+K / Ctrl+K and closes on Escape or backdrop click", () => {
		render(
			<Cue.Dialog>
				<Cue.Input />
				<Cue.List>
					<Cue.Item id="home" label="Home" />
				</Cue.List>
			</Cue.Dialog>,
		);

		expect(screen.queryByRole("dialog")).toBeNull();

		fireEvent.keyDown(window, { key: "k", metaKey: true });
		expect(screen.getByRole("dialog")).toBeDefined();

		fireEvent.keyDown(window, { key: "Escape" });
		expect(screen.queryByRole("dialog")).toBeNull();

		fireEvent.keyDown(window, { key: "k", ctrlKey: true });
		const overlay = document.querySelector("[data-cue-overlay]");
		expect(overlay).not.toBeNull();

		fireEvent.mouseDown(overlay!);
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	it("closes on item selection by default, but stays open when onSelect pushes a page", () => {
		const onHome = vi.fn();
		render(
			<Cue.Dialog defaultOpen>
				<Cue.Input />
				<Cue.List>
					<ThemeOpener />
					<Cue.Item id="home" label="Home" onSelect={onHome} />
					<Cue.Page id="theme">
						<Cue.Item id="dark" label="Dark" />
					</Cue.Page>
				</Cue.List>
			</Cue.Dialog>,
		);

		// Selecting ThemeOpener pushes a nested page, so the dialog must stay open.
		fireEvent.click(screen.getByText("Change theme"));
		expect(screen.getByRole("dialog")).toBeDefined();
		expect(screen.getByText("Dark")).toBeDefined();

		// Selecting a leaf item closes the dialog.
		fireEvent.click(screen.getByText("Dark"));
		expect(screen.queryByRole("dialog")).toBeNull();
	});
});

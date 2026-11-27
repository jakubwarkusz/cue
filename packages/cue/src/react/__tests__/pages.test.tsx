import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Cue, useCue } from "../../index.js";

afterEach(cleanup);

function NestedDemo(): React.ReactElement {
	const { pushPage } = useCue();
	return (
		<>
			<Cue.Breadcrumbs rootLabel="Commands" />
			<Cue.Input />
			<Cue.List>
				<Cue.Item
					id="theme"
					label="Change theme"
					onSelect={() => pushPage({ id: "theme", label: "Theme" })}
				/>
				<Cue.Page id="theme">
					<Cue.Item id="light" label="Light" />
					<Cue.Item id="dark" label="Dark" />
				</Cue.Page>
			</Cue.List>
		</>
	);
}

describe("Cue.Page and Cue.Breadcrumbs", () => {
	it("navigates into a nested page, filters within it, and pops on Backspace when empty", () => {
		render(
			<Cue.Root>
				<NestedDemo />
			</Cue.Root>,
		);

		const input = screen.getByRole("combobox");
		expect(screen.getByText("Change theme")).toBeDefined();
		expect(screen.queryByText("Dark")).toBeNull();

		// Push into the "theme" page via Enter.
		fireEvent.keyDown(input, { key: "Enter" });
		expect(screen.getByText("Light")).toBeDefined();
		expect(screen.getByText("Dark")).toBeDefined();
		expect(screen.queryByText("Change theme")).toBeNull();
		expect(screen.getByText("Commands")).toBeDefined();
		expect(screen.getByText("Theme")).toBeDefined();

		// Filter inside the nested page.
		fireEvent.change(input, { target: { value: "dar" } });
		expect(screen.getByText("Dark")).toBeDefined();
		expect(screen.queryByText("Light")).toBeNull();

		// Backspace with non-empty input does not pop the page.
		fireEvent.keyDown(input, { key: "Backspace" });
		expect(screen.getByText("Dark")).toBeDefined();

		// Clear input, then Backspace pops back to root.
		fireEvent.change(input, { target: { value: "" } });
		fireEvent.keyDown(input, { key: "Backspace" });
		expect(screen.getByText("Change theme")).toBeDefined();
		expect(screen.queryByText("Dark")).toBeNull();
	});
});

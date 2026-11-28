import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Cue } from "../../index.js";

afterEach(cleanup);

describe("Cue.Highlight, Cue.Group, Cue.Empty and Cue.Loading", () => {
	it("highlights matched ranges and hides unmatched groups while showing Empty", () => {
		render(
			<Cue.Root>
				<Cue.Input />
				<Cue.List>
					<Cue.Group id="nav" heading="Navigation">
						<Cue.Item id="settings" label="Open settings">
							<Cue.Highlight />
						</Cue.Item>
					</Cue.Group>
					<Cue.Group id="actions" heading="Actions">
						<Cue.Item id="copy" label="Copy link" />
					</Cue.Group>
					<Cue.Empty>Nothing here</Cue.Empty>
				</Cue.List>
			</Cue.Root>,
		);

		const input = screen.getByRole("combobox");
		fireEvent.change(input, { target: { value: "set" } });

		const marks = document.querySelectorAll("mark[data-cue-match]");
		expect(marks).toHaveLength(1);
		expect(marks[0]?.textContent).toBe("set");

		// One box per item, so a flex row cannot pull the pieces apart.
		const item = document.querySelector("[data-cue-item]");
		const box = item?.querySelector(":scope > [data-cue-text]");
		expect(box?.textContent).toBe("Open settings");
		expect(box?.hasAttribute("data-matching")).toBe(true);

		const groups = document.querySelectorAll("[data-cue-group]");
		expect(groups[0]?.hasAttribute("hidden")).toBe(false);
		expect(groups[1]?.hasAttribute("hidden")).toBe(true);
		expect(screen.queryByText("Nothing here")).toBeNull();

		fireEvent.change(input, { target: { value: "zzzzzz" } });
		expect(screen.getByText("Nothing here")).toBeDefined();
	});

	it("renders Cue.Loading and suppresses Cue.Empty while loading", () => {
		render(
			<Cue.Root loading>
				<Cue.Input />
				<Cue.List>
					<Cue.Loading>Searching...</Cue.Loading>
					<Cue.Empty>No results</Cue.Empty>
				</Cue.List>
			</Cue.Root>,
		);

		expect(screen.getByText("Searching...")).toBeDefined();
		expect(screen.queryByText("No results")).toBeNull();
	});
});

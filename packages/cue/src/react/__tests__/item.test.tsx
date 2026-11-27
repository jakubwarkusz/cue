import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Cue, useCue } from "../../index.js";

afterEach(cleanup);

// Re-renders on every store change, so `keywords` is a new array each time.
function ThemeItem() {
	const { pushPage } = useCue();
	return (
		<Cue.Item
			id="theme"
			label="Change theme"
			keywords={["dark", "light"]}
			onSelect={() => pushPage({ id: "theme", label: "Theme" })}
		/>
	);
}

describe("Cue.Item", () => {
	it("accepts inline keyword arrays from a subscribed parent without looping", () => {
		const errors = vi.spyOn(console, "error").mockImplementation(() => {});
		render(
			<Cue.Root>
				<Cue.Input />
				<Cue.List>
					<ThemeItem />
					<Cue.Item id="copy" label="Copy link" />
				</Cue.List>
			</Cue.Root>,
		);

		fireEvent.change(screen.getByRole("combobox"), { target: { value: "dark" } });
		expect(screen.getAllByRole("option")).toHaveLength(1);
		expect(errors).not.toHaveBeenCalled();
		errors.mockRestore();
	});
});

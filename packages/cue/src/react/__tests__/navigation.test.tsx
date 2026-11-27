import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Cue } from "../../index.js";

afterEach(cleanup);

describe("Cue keyboard and pointer navigation", () => {
	it("moves across selectable options via Arrow keys, Ctrl+N/P, Home/End and selects on Enter", () => {
		const onOne = vi.fn();
		const onThree = vi.fn();

		render(
			<Cue.Root>
				<Cue.Input />
				<Cue.List>
					<Cue.Item id="one" label="One" onSelect={onOne} />
					<Cue.Item id="two" label="Two" disabled />
					<Cue.Item id="three" label="Three" onSelect={onThree} />
				</Cue.List>
			</Cue.Root>,
		);

		const input = screen.getByRole("combobox");
		const one = screen.getByRole("option", { name: "One" });
		const three = screen.getByRole("option", { name: "Three" });

		expect(one.getAttribute("aria-selected")).toBe("true");
		expect(input.getAttribute("aria-activedescendant")).toBe(one.id);

		// ArrowDown skips disabled "Two" and activates "Three".
		fireEvent.keyDown(input, { key: "ArrowDown" });
		expect(three.getAttribute("aria-selected")).toBe("true");
		expect(input.getAttribute("aria-activedescendant")).toBe(three.id);

		// Ctrl+P moves back to "One".
		fireEvent.keyDown(input, { key: "p", ctrlKey: true });
		expect(one.getAttribute("aria-selected")).toBe("true");

		// End jumps to "Three", Enter invokes onThree.
		fireEvent.keyDown(input, { key: "End" });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onThree).toHaveBeenCalledTimes(1);
		expect(onOne).not.toHaveBeenCalled();
	});

	it("ignores mouseMove when pointer coordinates have not changed", () => {
		render(
			<Cue.Root>
				<Cue.Input />
				<Cue.List>
					<Cue.Item id="a" label="Alpha" />
					<Cue.Item id="b" label="Beta" />
				</Cue.List>
			</Cue.Root>,
		);

		const input = screen.getByRole("combobox");
		const alpha = screen.getByRole("option", { name: "Alpha" });
		const beta = screen.getByRole("option", { name: "Beta" });

		// Real pointer move activates Beta.
		fireEvent.mouseMove(beta, { clientX: 100, clientY: 200 });
		expect(beta.getAttribute("aria-selected")).toBe("true");

		// Keyboard moves back to Alpha.
		fireEvent.keyDown(input, { key: "ArrowUp" });
		expect(alpha.getAttribute("aria-selected")).toBe("true");

		// Stationary mouseMove at the exact same coordinates must not steal focus back to Beta.
		fireEvent.mouseMove(beta, { clientX: 100, clientY: 200 });
		expect(alpha.getAttribute("aria-selected")).toBe("true");

		// Moving the pointer to new coordinates activates Beta again.
		fireEvent.mouseMove(beta, { clientX: 104, clientY: 202 });
		expect(beta.getAttribute("aria-selected")).toBe("true");
	});
});

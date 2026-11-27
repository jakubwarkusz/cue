import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Cue } from "../../index.js";

afterEach(cleanup);

describe("Cue.List scroll edges and fade", () => {
	it("sets data-fade by default and updates data-scroll-top / data-scroll-bottom on scroll", () => {
		render(
			<Cue.Root>
				<Cue.List>
					<Cue.Item id="a" label="Alpha" />
				</Cue.List>
			</Cue.Root>,
		);

		const list = screen.getByRole("listbox");
		expect(list.hasAttribute("data-fade")).toBe(true);

		Object.defineProperty(list, "clientHeight", { value: 200, configurable: true });
		Object.defineProperty(list, "scrollHeight", { value: 500, configurable: true });
		Object.defineProperty(list, "scrollTop", { value: 0, writable: true, configurable: true });

		fireEvent.scroll(list);
		expect(list.hasAttribute("data-scroll-top")).toBe(false);
		expect(list.hasAttribute("data-scroll-bottom")).toBe(true);

		list.scrollTop = 100;
		fireEvent.scroll(list);
		expect(list.hasAttribute("data-scroll-top")).toBe(true);
		expect(list.hasAttribute("data-scroll-bottom")).toBe(true);

		list.scrollTop = 300;
		fireEvent.scroll(list);
		expect(list.hasAttribute("data-scroll-top")).toBe(true);
		expect(list.hasAttribute("data-scroll-bottom")).toBe(false);
	});

	it("omits data-fade when fade={false}", () => {
		render(
			<Cue.Root>
				<Cue.List fade={false}>
					<Cue.Item id="a" label="Alpha" />
				</Cue.List>
			</Cue.Root>,
		);

		expect(screen.getByRole("listbox").hasAttribute("data-fade")).toBe(false);
	});
});

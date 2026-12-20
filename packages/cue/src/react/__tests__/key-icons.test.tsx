import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";

import { Cue } from "../cue.js";

afterEach(cleanup);

test("cue's own icons carry a size, so they stay small without the stylesheet", () => {
	const { container } = render(
		<Cue.Root defaultQuery="a">
			<Cue.Input />
			<Cue.Shortcut keys={["cmd"]} />
		</Cue.Root>,
	);

	const icons = [...container.querySelectorAll("svg")];
	// Search, clear and the Command key.
	expect(icons).toHaveLength(3);
	for (const icon of icons) {
		expect(icon.getAttribute("width")).toBe("16");
		expect(icon.getAttribute("height")).toBe("16");
	}
});

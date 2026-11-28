import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Cue, useCue } from "../../index.js";
import { lockBodyScroll } from "../dom/scroll-lock.js";
import { dampUpwardPull } from "../dom/sheet-drag.js";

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

	it("renders a sheet handle when mobileSheet is enabled and dismisses on downward drag", async () => {
		vi.useFakeTimers();
		try {
			expect(dampUpwardPull(50)).toBe(50);
			expect(dampUpwardPull(-1000)).toBeGreaterThan(-25);
			expect(dampUpwardPull(-1000)).toBeLessThan(0);

			render(
				<Cue.Dialog defaultOpen mobileSheet>
					<Cue.Input />
					<Cue.List>
						<Cue.Item id="home" label="Home" />
					</Cue.List>
				</Cue.Dialog>,
			);

			const panel = screen.getByRole("dialog");
			expect(document.querySelector("[data-cue-sheet-handle]")).not.toBeNull();

			fireEvent.pointerDown(panel, { pointerId: 1, button: 0, clientX: 100, clientY: 100 });
			// Cross drag slop first to claim gesture, then drag past dismiss distance.
			fireEvent.pointerMove(panel, { pointerId: 1, clientX: 100, clientY: 112 });
			fireEvent.pointerMove(panel, { pointerId: 1, clientX: 100, clientY: 260 });
			fireEvent.pointerUp(panel, { pointerId: 1, clientX: 100, clientY: 260 });

			await vi.advanceTimersByTimeAsync(200);
			expect(screen.queryByRole("dialog")).toBeNull();
		} finally {
			vi.useRealTimers();
		}
	});

	it("locks body scroll with position fixed for iOS Safari and restores scroll position on unlock", () => {
		const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
		const originalScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");
		Object.defineProperty(window, "scrollY", { configurable: true, value: 240 });

		try {
			const unlock = lockBodyScroll();
			expect(document.documentElement.style.overflow).toBe("hidden");
			expect(document.body.style.position).toBe("fixed");
			expect(document.body.style.top).toBe("-240px");

			unlock();
			expect(document.documentElement.style.overflow).toBe("");
			expect(document.body.style.position).toBe("");
			expect(document.body.style.top).toBe("");
			expect(scrollTo).toHaveBeenCalledWith(0, 240);
		} finally {
			scrollTo.mockRestore();
			if (originalScrollY) {
				Object.defineProperty(window, "scrollY", originalScrollY);
			}
		}
	});
});

import { describe, expect, it, vi } from "vitest";

import { createCueStore } from "../store.js";

describe("createCueStore", () => {
	it("registers items in insertion order and highlights the first selectable item", () => {
		const store = createCueStore();
		store.registerItem({ id: "a", label: "Alpha", disabled: true });
		store.registerItem({ id: "b", label: "Beta" });
		store.registerItem({ id: "c", label: "Gamma" });

		const snap = store.getSnapshot();
		expect(snap.visibleIds).toEqual(["a", "b", "c"]);
		expect(snap.activeId).toBe("b");
		expect(snap.filteredCount).toBe(3);
	});

	it("filters and ranks items by score, priority and registration order", () => {
		const store = createCueStore();
		store.registerItem({ id: "1", label: "Change theme", groupId: "prefs" });
		store.registerItem({ id: "2", label: "Theme", groupId: "prefs" });
		store.registerItem({ id: "3", label: "Open settings", groupId: "nav" });

		store.setQuery("theme");
		const snap = store.getSnapshot();

		expect(snap.visibleIds).toEqual(["2", "1"]);
		expect(snap.activeId).toBe("2");
		expect(snap.visibleGroups.has("prefs")).toBe(true);
		expect(snap.visibleGroups.has("nav")).toBe(false);
		expect(snap.matches.get("2")?.ranges).toEqual([[0, 5]]);
	});

	it("keeps forceMount items and groups visible regardless of query", () => {
		const store = createCueStore();
		store.registerGroup({ id: "ask", forceMount: true });
		store.registerItem({ id: "home", label: "Home" });
		store.registerItem({ id: "fallback", label: "Ask AI", groupId: "ask", forceMount: true });

		store.setQuery("something unmatched");
		const snap = store.getSnapshot();

		expect(snap.visibleIds).toEqual(["fallback"]);
		expect(snap.visibleGroups.has("ask")).toBe(true);
	});

	it("navigates across selectable items, skipping disabled ones, with and without loop", () => {
		const store = createCueStore({ loop: true });
		store.registerItem({ id: "1", label: "One" });
		store.registerItem({ id: "2", label: "Two", disabled: true });
		store.registerItem({ id: "3", label: "Three" });

		expect(store.getSnapshot().activeId).toBe("1");
		store.move(1);
		expect(store.getSnapshot().activeId).toBe("3");
		store.move(1);
		expect(store.getSnapshot().activeId).toBe("1");
		store.move(-1);
		expect(store.getSnapshot().activeId).toBe("3");

		store.setOptions({ loop: false });
		store.move(1);
		expect(store.getSnapshot().activeId).toBe("3");
		store.first();
		expect(store.getSnapshot().activeId).toBe("1");
		store.last();
		expect(store.getSnapshot().activeId).toBe("3");
	});

	it("invokes onSelect on the active item", () => {
		const onSelect = vi.fn();
		const store = createCueStore();
		store.registerItem({ id: "save", label: "Save", onSelect });

		expect(store.selectActive()).toBe(true);
		expect(onSelect).toHaveBeenCalledTimes(1);
	});

	it("manages nested page stacks and clears query on navigation", () => {
		const onQueryChange = vi.fn();
		const store = createCueStore({ onQueryChange });
		store.registerItem({ id: "theme", label: "Change theme" });
		store.registerItem({ id: "light", label: "Light", pageId: "theme" });
		store.registerItem({ id: "dark", label: "Dark", pageId: "theme" });

		expect(store.getSnapshot().visibleIds).toEqual(["theme"]);

		store.setQuery("th");
		store.pushPage({ id: "theme", label: "Theme" });

		expect(store.getSnapshot().activePageId).toBe("theme");
		expect(store.getSnapshot().query).toBe("");
		expect(store.getSnapshot().visibleIds).toEqual(["light", "dark"]);
		expect(store.getSnapshot().activeId).toBe("light");
		expect(onQueryChange).toHaveBeenLastCalledWith("");

		expect(store.popPage()).toBe(true);
		expect(store.getSnapshot().activePageId).toBeUndefined();
		expect(store.getSnapshot().visibleIds).toEqual(["theme"]);
		expect(store.popPage()).toBe(false);
	});

	it("notifies subscribers and cleans up on unregister", () => {
		const listener = vi.fn();
		const store = createCueStore();
		const unsub = store.subscribe(listener);

		const unregister = store.registerItem({ id: "a", label: "Alpha" });
		expect(store.getSnapshot().visibleIds).toEqual(["a"]);
		expect(listener).toHaveBeenCalledTimes(1);

		unregister();
		expect(store.getSnapshot().visibleIds).toEqual([]);
		expect(store.getSnapshot().activeId).toBeUndefined();
		expect(listener).toHaveBeenCalledTimes(2);

		unsub();
		store.setQuery("next");
		expect(listener).toHaveBeenCalledTimes(2);
	});
});

import { describe, expect, it } from "vitest";

import { defaultFilter, mergeRanges, scoreText } from "../score.js";

describe("mergeRanges", () => {
	it("merges overlapping and adjacent ranges in sorted order", () => {
		expect(
			mergeRanges([
				[5, 7],
				[0, 2],
				[2, 4],
				[6, 9],
			]),
		).toEqual([
			[0, 4],
			[5, 9],
		]);
	});
});

describe("scoreText", () => {
	it("returns score 1 and empty ranges for an empty or whitespace query", () => {
		expect(scoreText("Change theme", "")).toEqual({ score: 1, ranges: [] });
		expect(scoreText("Change theme", "   ")).toEqual({ score: 1, ranges: [] });
	});

	it("ranks exact > prefix > word boundary > mid-word > fuzzy", () => {
		const exact = scoreText("theme", "theme").score;
		const prefix = scoreText("theme settings", "theme").score;
		const wordBoundary = scoreText("change theme", "theme").score;
		const midWord = scoreText("rethemed", "theme").score;
		const fuzzy = scoreText("the main menu", "theme").score;

		expect(exact).toBeGreaterThan(prefix);
		expect(prefix).toBeGreaterThan(wordBoundary);
		expect(wordBoundary).toBeGreaterThan(midWord);
		expect(midWord).toBeGreaterThan(fuzzy);
		expect(fuzzy).toBeGreaterThan(0);
	});

	it("returns exact highlight ranges for contiguous and multi-token matches", () => {
		const single = scoreText("Change theme", "theme");
		expect(single.ranges).toEqual([[7, 12]]);

		const multi = scoreText("Open settings panel", "open panel");
		expect(multi.score).toBeGreaterThan(0);
		expect(multi.ranges).toEqual([
			[0, 4],
			[14, 19],
		]);
	});

	it("matches camelCase boundaries and returns non-zero score", () => {
		const match = scoreText("toggleDarkMode", "tdm");
		expect(match.score).toBeGreaterThan(0);
		expect(match.ranges).toEqual([
			[0, 1],
			[6, 7],
			[10, 11],
		]);
	});

	it("excludes non-matching queries", () => {
		expect(scoreText("Change theme", "xyz")).toEqual({ score: 0, ranges: [] });
		expect(scoreText("Change theme", "change xyz")).toEqual({ score: 0, ranges: [] });
	});
});

describe("defaultFilter", () => {
	it("ranks label matches above keyword-only matches", () => {
		const byLabel = defaultFilter({ id: "1", label: "Appearance" }, "appear");
		const byKeyword = defaultFilter(
			{ id: "2", label: "Theme", keywords: ["appearance"] },
			"appear",
		);

		expect(byLabel.score).toBeGreaterThan(byKeyword.score);
		expect(byLabel.ranges).toEqual([[0, 6]]);
		expect(byKeyword.ranges).toEqual([]);
	});

	it("supports multi-word queries split across label and keywords", () => {
		const result = defaultFilter(
			{ id: "1", label: "Dark mode", keywords: ["appearance", "theme"] },
			"dark theme",
		);
		expect(result.score).toBeGreaterThan(0);
		expect(result.ranges).toEqual([[0, 4]]);
	});
});

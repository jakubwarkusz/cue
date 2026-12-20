import { foldText } from "./fold.js";
import type { CueFilter, CueItemRecord, CueMatchRange, CueScoreResult } from "./types.js";

const EXACT_MATCH_BONUS = 200;
const PREFIX_MATCH_BONUS = 100;
const SUBSTRING_MATCH_BONUS = 60;
const WORD_BOUNDARY_BONUS = 32;
const CONSECUTIVE_BONUS = 16;
const CAMEL_CASE_BONUS = 18;
const BASE_CHAR_SCORE = 10;
const GAP_PENALTY = 1.5;
/** Keeps `Łódź` above `Lodz` for the query `łódź`, and the other way round. */
const ACCENT_PENALTY = 8;
const KEYWORD_MULTIPLIER = 0.65;

const NO_MATCH: CueScoreResult = { score: 0, ranges: [] };
const EMPTY_QUERY_MATCH: CueScoreResult = { score: 1, ranges: [] };

const WORD_CHARACTER = /[\p{L}\p{N}\p{M}]/u;

function isWordBoundary(text: string, index: number): boolean {
	if (index === 0) return true;
	const prev = text[index - 1];
	return prev !== undefined && !WORD_CHARACTER.test(prev);
}

function isCamelBoundary(text: string, index: number): boolean {
	if (index === 0) return false;
	const prev = text[index - 1];
	const curr = text[index];
	if (prev === undefined || curr === undefined) return false;
	return (
		prev === prev.toLowerCase() &&
		prev !== prev.toUpperCase() &&
		curr === curr.toUpperCase() &&
		curr !== curr.toLowerCase()
	);
}

/**
 * Merges adjacent or overlapping `[start, end)` match ranges into a minimal
 * sorted list suitable for rendering highlight spans.
 */
export function mergeRanges(ranges: readonly CueMatchRange[]): CueMatchRange[] {
	if (ranges.length <= 1) return [...ranges];
	const sorted = [...ranges].toSorted((a, b) => a[0] - b[0] || a[1] - b[1]);
	const merged: CueMatchRange[] = [];

	for (const range of sorted) {
		const last = merged.at(-1);
		if (!last || range[0] > last[1]) {
			merged.push(range);
		} else if (range[1] > last[1]) {
			merged[merged.length - 1] = [last[0], range[1]];
		}
	}

	return merged;
}

/**
 * Matches a single whitespace-free token against `text`, returning a relevance
 * score and merged highlight ranges.
 *
 * Prefers contiguous substring matches (especially at word boundaries) before
 * falling back to fuzzy subsequence matching. Case and accents don't have to match.
 */
function scoreToken(text: string, token: string): CueScoreResult {
	const { value: foldedText, starts, ends } = foldText(text);
	const foldedToken = foldText(token).value;
	const tokenLen = foldedToken.length;

	const startOf = (index: number): number => starts?.[index] ?? index;
	const endOf = (index: number): number => ends?.[index] ?? index + 1;
	// One character can fold to two letters (`ß` to `ss`); a word starts only at the first.
	const startsCharacter = (index: number): boolean =>
		index === 0 || startOf(index) !== startOf(index - 1);
	const accentPenalty = (start: number, end: number): number =>
		text.slice(start, end).normalize("NFC").toLowerCase() ===
		token.normalize("NFC").toLowerCase()
			? 0
			: ACCENT_PENALTY;

	if (tokenLen === 0) return EMPTY_QUERY_MATCH;
	if (tokenLen > foldedText.length) return NO_MATCH;

	// Fast path: exact match.
	if (foldedText === foldedToken) {
		return {
			score:
				EXACT_MATCH_BONUS +
				PREFIX_MATCH_BONUS +
				SUBSTRING_MATCH_BONUS +
				WORD_BOUNDARY_BONUS +
				tokenLen * (BASE_CHAR_SCORE + CONSECUTIVE_BONUS) -
				accentPenalty(0, text.length),
			ranges: [[0, text.length]],
		};
	}

	// Prefer the best contiguous substring occurrence (favouring word boundaries).
	let bestSubIndex = -1;
	let bestSubScore = -1;
	let searchFrom = 0;

	while (searchFrom <= foldedText.length - tokenLen) {
		const found = foldedText.indexOf(foldedToken, searchFrom);
		if (found === -1) break;

		let candidateScore =
			SUBSTRING_MATCH_BONUS + tokenLen * (BASE_CHAR_SCORE + CONSECUTIVE_BONUS);
		if (found === 0) {
			candidateScore += PREFIX_MATCH_BONUS + WORD_BOUNDARY_BONUS;
		} else if (startsCharacter(found) && isWordBoundary(text, startOf(found))) {
			candidateScore += WORD_BOUNDARY_BONUS;
		} else if (startsCharacter(found) && isCamelBoundary(text, startOf(found))) {
			candidateScore += CAMEL_CASE_BONUS;
		}
		candidateScore -= found * 0.25;
		candidateScore -= accentPenalty(startOf(found), endOf(found + tokenLen - 1));

		if (candidateScore > bestSubScore) {
			bestSubScore = candidateScore;
			bestSubIndex = found;
		}
		searchFrom = found + 1;
	}

	if (bestSubIndex !== -1) {
		return {
			score: Math.max(1, bestSubScore),
			ranges: [[startOf(bestSubIndex), endOf(bestSubIndex + tokenLen - 1)]],
		};
	}

	// Fallback: greedy fuzzy subsequence match with boundary and adjacency bonuses.
	const ranges: CueMatchRange[] = [];
	let score = 0;
	let textIndex = 0;
	let prevMatchIndex = -2;

	for (let tokenIndex = 0; tokenIndex < tokenLen; tokenIndex++) {
		const target = foldedToken[tokenIndex];
		if (target === undefined) break;

		const found = foldedText.indexOf(target, textIndex);
		if (found === -1) return NO_MATCH;

		score += BASE_CHAR_SCORE;
		if (found === prevMatchIndex + 1) {
			score += CONSECUTIVE_BONUS;
		} else if (prevMatchIndex >= 0) {
			score -= (found - prevMatchIndex - 1) * GAP_PENALTY;
		}

		if (startsCharacter(found) && isWordBoundary(text, startOf(found))) {
			score += WORD_BOUNDARY_BONUS;
		} else if (startsCharacter(found) && isCamelBoundary(text, startOf(found))) {
			score += CAMEL_CASE_BONUS;
		}

		ranges.push([startOf(found), endOf(found)]);
		prevMatchIndex = found;
		textIndex = found + 1;
	}

	return {
		score: Math.max(1, score),
		ranges: mergeRanges(ranges),
	};
}

/**
 * Scores a multi-word query against a single string.
 * Every whitespace-separated token must match for the overall score to be positive.
 */
export function scoreText(text: string, query: string): CueScoreResult {
	const trimmed = query.trim();
	if (trimmed.length === 0) return EMPTY_QUERY_MATCH;

	const tokens = trimmed.split(/\s+/);
	if (tokens.length === 1) {
		return scoreToken(text, tokens[0] ?? "");
	}

	let totalScore = 0;
	const allRanges: CueMatchRange[] = [];

	for (const token of tokens) {
		const result = scoreToken(text, token);
		if (result.score <= 0) return NO_MATCH;
		totalScore += result.score;
		allRanges.push(...result.ranges);
	}

	return {
		score: totalScore / tokens.length,
		ranges: mergeRanges(allRanges),
	};
}

/**
 * Default item scorer used by `createCueStore`.
 *
 * Matches every query token against the item's `label` and `keywords`.
 * Matches in `label` rank above keyword-only matches and produce highlight ranges.
 */
export const defaultFilter: CueFilter = (item: CueItemRecord, query: string): CueScoreResult => {
	const trimmed = query.trim();
	if (trimmed.length === 0) return EMPTY_QUERY_MATCH;

	const tokens = trimmed.split(/\s+/);
	const keywords = item.keywords ?? [];

	let totalScore = 0;
	const labelRanges: CueMatchRange[] = [];

	for (const token of tokens) {
		const labelMatch = scoreToken(item.label, token);
		let bestScore = labelMatch.score;

		if (labelMatch.score > 0) {
			labelRanges.push(...labelMatch.ranges);
		}

		for (const keyword of keywords) {
			const keywordMatch = scoreToken(keyword, token);
			const weighted = keywordMatch.score * KEYWORD_MULTIPLIER;
			if (weighted > bestScore) {
				bestScore = weighted;
			}
		}

		if (bestScore <= 0) return NO_MATCH;
		totalScore += bestScore;
	}

	return {
		score: totalScore / tokens.length,
		ranges: mergeRanges(labelRanges),
	};
};

/** Alias for `defaultFilter` for direct programmatic scoring of items. */
export function scoreItem(item: CueItemRecord, query: string): CueScoreResult {
	return defaultFilter(item, query);
}

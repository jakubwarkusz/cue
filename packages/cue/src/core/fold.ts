/** Text reduced to what search compares, with a way back to the original characters. */
export type FoldedText = {
	/** Lowercase text without accents. */
	value: string;
	/** Start of the original character behind each index of `value`. `undefined` when they line up. */
	starts?: readonly number[] | undefined;
	/** End (exclusive) of the original character behind each index of `value`. */
	ends?: readonly number[] | undefined;
};

// oxlint-disable-next-line no-control-regex -- the ASCII range is the point
const ASCII = /^[\u0000-\u007f]*$/;

/** A character with the marks that follow it, including half-width Japanese voicing marks. */
const CLUSTER = /.[\p{M}\uff9e\uff9f]*/gsu;

/**
 * Marks people leave out when they type: accents, Hebrew points and Arabic vowel signs. Marks
 * of other scripts, such as Hindi vowels or Japanese voicing, change the word and stay.
 */
const OPTIONAL_MARKS =
	/[\u0300-\u036f\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u064b-\u065f\u0670]/g;

/** Letters that Unicode doesn't split into a base letter and an accent. */
const LETTERS: Readonly<Record<string, string>> = {
	ß: "ss",
	æ: "ae",
	œ: "oe",
	ø: "o",
	ł: "l",
	đ: "d",
	ð: "d",
	þ: "th",
	ħ: "h",
	ŧ: "t",
	ŋ: "n",
	ı: "i",
	ς: "σ",
	ґ: "г",
	ى: "ي",
};

const SPECIAL = new RegExp(`[${Object.keys(LETTERS).join("")}]`, "g");
const KATAKANA = /[\u30a1-\u30f6]/g;

function foldCluster(cluster: string): string {
	if (cluster.length === 1 && cluster < "\u0080") return cluster.toLowerCase();
	return cluster
		.normalize("NFKD")
		.replace(OPTIONAL_MARKS, "")
		.normalize("NFC")
		.toLowerCase()
		.replace(SPECIAL, (letter) => LETTERS[letter] ?? letter)
		.replace(KATAKANA, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));
}

/** Labels stay the same while the query changes, so each one is folded once. */
const cache = new Map<string, FoldedText>();
const CACHE_LIMIT = 5000;

/**
 * Lowercases text and drops differences people don't type: `Łódź` becomes `lodz`, `Straße`
 * becomes `strasse`, full-width `Ａ` becomes `a` and katakana becomes hiragana.
 */
export function foldText(text: string): FoldedText {
	if (ASCII.test(text)) return { value: text.toLowerCase() };

	const cached = cache.get(text);
	if (cached) return cached;

	let value = "";
	const starts: number[] = [];
	const ends: number[] = [];

	for (const match of text.matchAll(CLUSTER)) {
		const letters = foldCluster(match[0]);
		value += letters;
		for (let i = 0; i < letters.length; i++) {
			starts.push(match.index);
			ends.push(match.index + match[0].length);
		}
	}

	const folded: FoldedText = { value, starts, ends };
	if (cache.size >= CACHE_LIMIT) cache.clear();
	cache.set(text, folded);
	return folded;
}

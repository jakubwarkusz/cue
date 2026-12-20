/** Key code browsers give to key presses handled by an input method. */
const INPUT_METHOD_KEY_CODE = 229;

/**
 * Whether the key press belongs to an input method, e.g. Enter confirming a Japanese word.
 *
 * Safari ends the composition before that Enter, so `isComposing` is already `false` there and
 * only the key code tells. `keyCode` is deprecated without a replacement for this case, hence
 * the type of its own.
 */
export function isComposing(event: KeyboardEvent): boolean {
	const { keyCode }: { readonly keyCode: number } = event;
	return event.isComposing || keyCode === INPUT_METHOD_KEY_CODE;
}

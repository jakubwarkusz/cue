import { Feature, Features } from "@wrksz/docs/home";
import { Code } from "@wrksz/docs/typography";

/** Screenshots of the real palette, one file per theme. */
function image(name: string) {
	return { src: `/features/${name}-light.png`, dark: `/features/${name}-dark.png` };
}

export function HomeFeatures() {
	return (
		<Features>
			<Feature image={image("search")} title="Fuzzy search">
				Typing <Code>chg</Code> finds Change theme. Matched letters are highlighted and the
				best match is first.
			</Feature>
			<Feature image={image("languages")} title="Accents and other scripts">
				<Code>an</Code> finds Gdańsk, <Code>strasse</Code> finds Straße. Enter does nothing
				while a Japanese, Chinese or Korean word is still being typed.
			</Feature>
			<Feature image={image("shortcuts")} title="Item shortcuts">
				<Code>{'shortcut="mod+shift+c"'}</Code> shows the keys on the item and runs it from
				anywhere on the page. <Code>mod</Code> is ⌘ on a Mac and Ctrl elsewhere.
			</Feature>
			<Feature image={image("recent")} title="Recent commands">
				<Code>{"<Cue.Recent />"}</Code> lists the last commands used until you start typing.
				Commands you use often rank higher in search.
			</Feature>
			<Feature image={image("pages")} title="Nested pages">
				An item can open a page of its own, like a theme picker. Backspace in the empty
				field goes back.
			</Feature>
			<Feature image={image("sheet")} title="Bottom sheet on phones">
				With <Code>mobileSheet</Code> the palette opens from the bottom and stays above the
				keyboard. Drag it down to close.
			</Feature>
		</Features>
	);
}

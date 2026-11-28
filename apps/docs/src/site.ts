import { defineSite, npm } from "@wrksz/docs";

export const site = defineSite({
	name: "cue",
	package: { name: "@wrksz/cue", registry: npm },
	description: "An opinionated, zero-dependency omnibar and command palette for React.",
	url: "https://cue.wrksz.dev",
	repo: { owner: "jakubwarkusz", name: "cue" },
	ogImages: true,
	footer: [
		{
			label: "Libraries",
			links: [
				{ label: "@wrksz/docs", href: "https://docs.wrksz.dev" },
				{ label: "@wrksz/themes", href: "https://themes.wrksz.dev" },
			],
		},
	],
});

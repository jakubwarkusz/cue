import { createSource } from "@wrksz/docs/source";

export const source = createSource({
	dir: "content/docs",
	changelog: "../../CHANGELOG.md",
	// Props tables read cue's source, so the site builds without its `dist`.
	types: { from: "../../packages/cue/src/index.ts" },
});

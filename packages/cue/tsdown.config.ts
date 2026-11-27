import { defineConfig } from "tsdown";

export default defineConfig({
	entry: ["src/index.ts"],
	format: "esm",
	platform: "neutral",
	root: "src",
	fixedExtension: false,
	unbundle: true,
	minify: true,
	dts: true,
	deps: { neverBundle: [/^react(?:-dom)?(?:\/|$)/] },
	env: { NODE_ENV: "production" },
});

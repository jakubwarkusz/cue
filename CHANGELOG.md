# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.1] - 2026-12-20

### Fixed

- *(cue)* Show items before they register and keep the highlight on its row ([0e95b95](https://github.com/jakubwarkusz/cue/commit/0e95b952a9a0580c41c4be8eac53dcd2f9c6bf7c))

### Documentation

- Rewrite the docs as guides with live demos ([5173506](https://github.com/jakubwarkusz/cue/commit/5173506ddceee956bfb663ff707e1f7eb8ee9a6c))

## [0.3.0] - 2026-12-20

### Added

- *(cue)* Run items from their shortcut ([323960b](https://github.com/jakubwarkusz/cue/commit/323960b4f1da491b112743a9df95d0a9cfa3464a))
- *(cue)* Add Cue.Recent ([b908bfb](https://github.com/jakubwarkusz/cue/commit/b908bfb99f3c8cdbbfaf72edef9d3102a9f4f88a))
- *(cue)* Open instantly from the keyboard ([a2d4143](https://github.com/jakubwarkusz/cue/commit/a2d4143fafff9b2f8823f090f5e61ad823591a56))
- *(docs)* Add features to the home page ([aba4c8a](https://github.com/jakubwarkusz/cue/commit/aba4c8a1c2bd27aafd72f5e7959b5929495b7609))

### Fixed

- *(cue)* Keep the first item active until one is picked ([8668b76](https://github.com/jakubwarkusz/cue/commit/8668b7635c38218564bcdfd4479f16e6b57dd8f4))
- *(cue)* Keep the rows around the active one in view ([175b4a3](https://github.com/jakubwarkusz/cue/commit/175b4a3909270a1db6c9faa93bb4a3f54ff5aea3))
- *(cue)* Go back to a page that is already open ([f90b5b7](https://github.com/jakubwarkusz/cue/commit/f90b5b7ec2e92727126acc3d6cf90e9fac0aae2d))
- *(cue)* Give the clear button a 40px target and press state ([448157b](https://github.com/jakubwarkusz/cue/commit/448157bdf7bf37f889f1e06e5a3c8dd33396b673))

### Documentation

- Drop the bundle size from the readme ([ab11fe8](https://github.com/jakubwarkusz/cue/commit/ab11fe853d80ff36c8b2a37e4ab30a7799718926))
- Refresh the readme banner ([4395f0c](https://github.com/jakubwarkusz/cue/commit/4395f0cd54031bbc9ebabdf1d6f88a11fd5bcdd9))

## [0.2.2] - 2026-12-20

### Added

- *(cue)* Search across accents and scripts ([5195c48](https://github.com/jakubwarkusz/cue/commit/5195c482800d759dca748d101ae5523c205fe2a9))

### Fixed

- *(cue)* Size parts the same without a css reset ([f8d4a72](https://github.com/jakubwarkusz/cue/commit/f8d4a72b9b7dc8976058f95490e00be0f4ef1ad0))
- *(cue)* Keep arrow keys in screen order ([e892386](https://github.com/jakubwarkusz/cue/commit/e8923866fc84d482cbb2e999a89b0157f373cbfa))
- *(cue)* Ignore keys while composing and support non-latin layouts ([c79dbf6](https://github.com/jakubwarkusz/cue/commit/c79dbf6b3f10e174ab01f220224348694d9af7db))

### Documentation

- *(cue)* Simplify the stylesheet import ([1f15c4d](https://github.com/jakubwarkusz/cue/commit/1f15c4dd95c1d7ea9da4db46ea630a997b881d9a))
- Add readme with screenshots ([717ff08](https://github.com/jakubwarkusz/cue/commit/717ff08e6f7e9d311ef8e15910c75434474d8a96))

### Miscellaneous

- *(docs)* Bump @wrksz/docs to 0.2.2 ([9d759bf](https://github.com/jakubwarkusz/cue/commit/9d759bf397c8992fc4a9aa51a68273de512f87a1))

## [0.2.1] - 2026-12-20

### Fixed

- *(cue)* Let theme overrides win and give icons a size ([33027b7](https://github.com/jakubwarkusz/cue/commit/33027b76c7ed3846d7118ed0094cdde89aa1468f))

### Documentation

- *(cue)* Add components page ([0cd1acc](https://github.com/jakubwarkusz/cue/commit/0cd1acc6e0803b67761457cd7c0234c0b9f47df5))
- *(cue)* Fix highlighting in component examples ([ed85fa3](https://github.com/jakubwarkusz/cue/commit/ed85fa39f9690298c35deeeea31cf6ba1b37eae2))
- *(cue)* Add styling page ([f284b99](https://github.com/jakubwarkusz/cue/commit/f284b999edb64eb7178f2907e293ae3dbb5bb4e2))

### Miscellaneous

- *(docs)* Bump @wrksz/docs to 0.2.1 ([7bb9e65](https://github.com/jakubwarkusz/cue/commit/7bb9e65dfaf5ef204adb7292427cb5ad6fa6cb4f))

## [0.2.0] - 2026-12-19

### Added

- *(docs)* Scaffold cue-docs site on @wrksz/docs with interactive hero keyboard ([a64d08e](https://github.com/jakubwarkusz/cue/commit/a64d08e070bb896bab03b0e1b564940545694fbf))
- *(docs)* Scaffold cue-docs site on @wrksz/docs with interactive hero keyboard ([d66cfdc](https://github.com/jakubwarkusz/cue/commit/d66cfdc13c2b4b706b731544be1b9f3a52024965))
- *(cue)* Add search icon, clear button, item icons, enter hint and footer ([03c964b](https://github.com/jakubwarkusz/cue/commit/03c964b531333b33992358df2985b051bddf8a67))

### Fixed

- *(docs)* Replace hero keyboard mask-image with dithered radial overlay to prevent banding ([00c7b92](https://github.com/jakubwarkusz/cue/commit/00c7b92de6461865814387d039762fde2bce8f90))

### Miscellaneous

- *(docs)* Update dependencies to versions 0.2.0 for @wrksz/docs and 0.1.2 for @wrksz/cue; add changelog page and enhance site metadata ([027d453](https://github.com/jakubwarkusz/cue/commit/027d4532943da083a13982391fdd2f1bd78c7e64))

## [0.1.2] - 2026-11-28

### Fixed

- *(cue)* Fix mobile sheet backdrop, keyboard inset, and scroll lock on iOS Safari ([5ccf0dd](https://github.com/jakubwarkusz/cue/commit/5ccf0ddd1648746b16192a17ec3bbdb462a7bc3d))

## [0.1.1] - 2026-11-28

### Fixed

- *(cue)* Render Highlight as one span and mark matches by colour only ([6f56c57](https://github.com/jakubwarkusz/cue/commit/6f56c578bdbb247eb518936d991e7462caf9ad0d))

## [0.1.0] - 2026-11-27

### Added

- *(cue)* Add core store and fuzzy scoring ([73131d7](https://github.com/jakubwarkusz/cue/commit/73131d744f1b60cb4a7df06a2d25d5796b68f6f6))
- *(cue)* Add headless primitives, dialog and sliding highlight ([0b6cd28](https://github.com/jakubwarkusz/cue/commit/0b6cd284cad6c7161885dc6af74d42169bdd7a92))
- *(cue)* Add default stylesheet, overlay scrollbar, SVG keycaps and optional mobile sheet ([04d5e4f](https://github.com/jakubwarkusz/cue/commit/04d5e4f2a1f0005171ca1e97a6d766721db9de65))

### Fixed

- *(cue)* Harden mobile sheet for iOS Safari with full-surface drag-to-dismiss ([8c45723](https://github.com/jakubwarkusz/cue/commit/8c4572328ef2105efb84fa68ca09366716b1e5dc))
- *(cue)* Avoid re-registering items with inline keyword arrays ([7aab743](https://github.com/jakubwarkusz/cue/commit/7aab743d4782a02a4b3c2619d3e26a60430d07e6))

### Miscellaneous

- Initialize monorepo tooling and workspace ([ccb3eb0](https://github.com/jakubwarkusz/cue/commit/ccb3eb00bfb8e709a73d94b001da14712118e508))
- *(cue)* Publish to npm on version tags ([819e673](https://github.com/jakubwarkusz/cue/commit/819e67397edcdbdeaa1caa7464aefd55f03e4d36))
- *(cue)* Stage releases on npm through trusted publishing ([ff5aaf6](https://github.com/jakubwarkusz/cue/commit/ff5aaf659c2cdfc0c0b4f9d25b0f31101408a1b1))
- *(cue)* Add make_latest and automated changelog generation on publish ([658b8a0](https://github.com/jakubwarkusz/cue/commit/658b8a030624afe34a0c6c3238cce37d1750ad7c))

### Other

- Initial commit ([708ee13](https://github.com/jakubwarkusz/cue/commit/708ee13fa4bdfc8a3ad1c440893c3717c5290c40))

[0.3.1]: https://github.com/jakubwarkusz/cue/compare/v0.3.0..v0.3.1
[0.3.0]: https://github.com/jakubwarkusz/cue/compare/v0.2.2..v0.3.0
[0.2.2]: https://github.com/jakubwarkusz/cue/compare/v0.2.1..v0.2.2
[0.2.1]: https://github.com/jakubwarkusz/cue/compare/v0.2.0..v0.2.1
[0.2.0]: https://github.com/jakubwarkusz/cue/compare/v0.1.2..v0.2.0
[0.1.2]: https://github.com/jakubwarkusz/cue/compare/v0.1.1..v0.1.2
[0.1.1]: https://github.com/jakubwarkusz/cue/compare/v0.1.0..v0.1.1
[0.1.0]: https://github.com/jakubwarkusz/cue/tree/v0.1.0

<!-- generated by git-cliff -->

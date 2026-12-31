# Changelog

## 0.2.12

- Update the English and Simplified Chinese READMEs with a new customization demo, clearer compatibility and testing details, and an expanded project directory tree.
- Refresh the README banner and contributor guide. Plugin behavior and compatibility are unchanged.

## 0.2.11

- **The Plugins → Overview tab now renders the whole document.** DSH's Plugins page renders a bundle's detail document as Markdown and intentionally omits raw HTML. The README's centered logo, `<h1>`, badges, banner, demo GIF and caption were raw HTML, so the in-app Overview showed empty "Overview" and "Demo" headings and only the Markdown sections. `README.md` and `README.zh-CN.md` are now pure Markdown: the banner, demo GIF, badges and links are all kept as standard Markdown images and links, so the Overview displays the demo animation, banner and badges too. Only the centering and fixed image widths are gone; GitHub loses those cosmetic touches as well.
- **Localized detail documents.** Added `locale/en.json` and `locale/zh.json` following the official bundle convention; `meta.detail` points the English UI at `README.md` and the Chinese UI at `README.zh-CN.md`, and the Plugins card title/description follow the interface language. Both locale files ship in the npm package.
- No runtime code changed: `index.js` and `client.js` are untouched. The release exists so the fixed Overview reaches the app through the normal npm update.

## 0.2.10

- **Restored DSH 0.4.x support.** `engines.dsh` was `>=0.2.2-rc.5 <0.4.0-0`, which does not match `0.4.0-rc.1` (or any 0.4.x), so DSH refused to load the plugin: it reported `incompatible-version` and no plugin code ran. The range is now `>=0.2.2-rc.5 <0.5.0-0`, which accepts 0.4.0 prereleases, 0.4.0 and 0.4.x while still rejecting 0.5.x.
- Checked every surface the plugin uses against the installed 0.4.0-rc.1 sources and found them unchanged: `ctx.contextMenus.register` with `target: 'workspace'` and the `{ workspaceId, displayTitle }` payload, the keyed `contextMenu.icon` slot, `ctx.slots.inject`, `ctx.effect`, the `window.__ModuleLoader__` client pattern with `require('react')`, and the sidebar row DOM (`data-row-key="workspace:..."`, folder `span` first direct child).
- No functional code changed, so the rebuilt `client.js` is byte-identical to 0.2.9. This release is a compatibility declaration.
- README compatibility tables and the Linux real-app CI updated to DeepSeek Harness 0.4.0-rc.1.

## 0.2.9

- **The compatibility table now states what was actually tested.** Plugin 0.2.8 was confirmed on a real Harness `0.3.0-rc.2` web app on Windows and, separately, on Linux by a new CI job. The table separates desktop, browser, and Linux, and lists macOS as still unverified instead of lumping it with Linux in one "unverified" row.
- **Added a Linux app check to CI.** The existing suites run the bundle against fixtures, so they prove the code works but not that the shipped package loads in the app. The new `linux-app` job installs Harness on the runner, adds this checkout to an isolated `DSH_HOME`, starts `dsh web`, and drives the sidebar with Playwright: menu entry, plugin slot icon, picker opens, icon and colour save, exactly one glyph, reload persistence, and Reset restoring the folder. Any failed check fails the job and prints the app log. See `.github/workflows/ci.yml` and `scripts/ci/real-app-check.mjs`.
- **Dev dependencies are current.** `vitest` 2 → 5.1.2 removes the six transitive advisories `npm audit` reported for the test runner; it now reports zero. `esbuild` moved to 0.28.2 because vitest 5 pulls Vite 8, which peer-requires esbuild 0.27 or later.
- The test suites needed no change for vitest 5, and the rebuilt `client.js` is byte-identical to 0.2.8, so no runtime behaviour changed. `npm audit --omit=dev` was already clean; only development tooling moved.

## 0.2.8

- **Restored DSH 0.3.0 support.** `engines.dsh` was `^0.2.2-rc.5`, which SemVer does not let match `0.3.0`, so DSH refused to load the plugin at all: it reported `incompatible-version` and no code in it ever ran. The range is now `>=0.2.2-rc.5 <0.4.0-0`, which accepts the whole 0.2.x line as well as 0.3.x.
- Checked every surface the plugin uses against the installed 0.3.0-rc.1 sources and found them all unchanged: the client module loader, `ctx.contextMenus.register` (including the payload `resolve` receives), the keyed `contextMenu.icon` slot and its `key` semantics, `ctx.effect`, and the sidebar row DOM, where the folder glyph is still the first direct child `span`.
- No functional code changed, so the rebuilt `client.js` is byte-identical to 0.2.7. This release is a compatibility declaration.
- Client plugins now run on React 19, since DSH dropped React 18 in 0.2.3-alpha.2. The plugin only ever calls `React.createElement` and takes React from the shared module table rather than bundling it, so it needed no change — but the browser test fixture loaded React's UMD build, which React 19 no longer ships, so the suite now bundles React to an IIFE instead of testing against a runtime the app no longer uses.
- `engines.node` now matches the runtime DSH itself requires, `^24.22.3 || >=26.13.1`, and CI runs Node 24.

## 0.2.7

- Include the full Feather MIT notice for bundled icons.

## 0.2.6

- **Fixed: the original folder glyph stayed visible beside a custom icon.** 0.2.4 and 0.2.5 marked the native glyph with `data-dsh-project-hidden` but shipped no CSS rule to act on it, so the folder and your icon were drawn on top of each other. The rule that consumes the attribute now ships with the plugin.
- Added a logo and a short demo of choosing an icon and a color to both READMEs, loaded from absolute image URLs so the npm package page can display them too. The demo GIF is downscaled to 600 px and 64 colours — 1.5 MB → 737 KB — so opening the README does not cost a megabyte and a half.
- Added a regression test that pins the fix to the CSS rule rather than to the attribute: it reads the computed `display`, asserts a rule consuming `data-dsh-project-hidden` exists, and runs it against a deliberately more specific sidebar rule so a dropped `!important` fails too. Verified to fail when the rule is removed.
- The README screenshot is now captured from Chromium only. It is a tracked file that the suite writes, and because the two browsers rasterise the dialog differently (their font stacks differ), whichever ran last won and the working tree came back dirty after every run.
- Documented the demo GIF's encoding recipe in CONTRIBUTING; it is the largest tracked asset and was previously unreproducible.

## 0.2.5

- The README "Website" link now points at the deployed site (`https://afnath-ahamed.github.io/dsh-project-icons/`) instead of a relative path to `docs/index.html`. That relative path resolved to raw source on npm, so the link went nowhere useful for anyone reading the package page. Added a Discussions link too.
- Removed three files nothing consumed. `b64.txt` (331.7 KB) was a leftover base64 blob from an attempt to upload the social-preview banner; `scripts/check-grid.mjs` was a one-off layout probe now covered by the "Show more" regression test; `scripts/measure.mjs` was superseded by `scripts/profile.mjs`. Nothing published changed — the `files` allowlist never included them, the rebuilt `client.js` is byte-identical, and the suite passes.
- Added `scripts/analysis/dead-files.mjs` and documented the brand assets and measurement scripts in CONTRIBUTING, so every tracked file now names its consumer.
- Stopped the performance tests from asserting wall-clock budgets. They failed on CI with "expected 220 to be less than 120" for work that takes ~2 ms locally, then passed on a re-run of the same commit — a flaky test is worse than none, because it teaches you to ignore red. They now assert structure instead (one page of 72 icons, one page of 48 emoji, "Show more" appends), which catches the regression they exist for regardless of machine speed. Timings live in `scripts/profile.mjs`, where a quiet machine can be used deliberately.
- Documentation and tests only; `client.js` is byte-identical to 0.2.4.

## 0.2.4

- **Fixed: typing an emoji and then pressing "Show more" cleared the input.** The emoji list had a click handler that reset the field on any click inside it, so paging looked like it discarded what you had typed. It now clears only when you actually pick an emoji from the grid, which is the one case where the text would contradict the selection.

- Verified the sidebar mutation observer is not a performance concern. The callback runs a document-wide `querySelectorAll` on every mutation; measured on a document of **12,211 nodes with 40 workspace rows**, one pass costs **0.002 ms** (0.014 ms including per-row reads). The signature guard means unchanged rows are not re-rendered. No change was made, because there is nothing to fix — `scripts/observer-cost.mjs` reproduces the measurement.

## 0.2.3

- **Fixed a visible break between pages in "Show more".** Each page was rendered into its own grid, so whenever a page boundary did not land on a full row the last row was left short and the next page started a fresh block, leaving a ragged row and a seam under it. Pages now append into a single grid, so rows flow continuously at any column count or window width.
- Same fix applies to the emoji grid, which uses the shared paging code.
- Added a test asserting that "Show more" keeps one grid and a uniform row pitch (measured at 41 px across rows before and after the page boundary).

## 0.2.2

- **Emoji tab is ~50× faster.** Rendering all ~130 emoji at once cost **90 ms** on first paint, because every glyph has to be rasterised before the tab responds. The grid now page-renders 48 at a time with **Show more**, the same way the icon grid already worked: measured **90 ms → ~1.7 ms** with layout forced, so the number reflects what the user actually waits for.
- Profiled the rest of the dialog and left it alone, because it was already fast: warm open ~6 ms, search keystroke ~1–2 ms, tab switches ~0.2–1.5 ms. A cold open costs ~50 ms once per session (first-call JIT and style resolution); lower than that was not worth added complexity.
- Tried caching built SVG nodes and cloning them for the grid. It made cold open **worse** (49 → 85 ms) because the first use pays build *and* clone, so it was reverted rather than shipped.
- Added a browser test that asserts emoji are paged and that a first switch stays under budget.

## 0.2.1

- Documentation only. The status line no longer pins a version: it said `0.1.0 beta` in README, the landing page and the banner, which had been stale since v0.1.1. It now reads "public beta" and states which platforms are actually verified.
- No code changes; `client.js` is byte-identical to 0.2.0.

## 0.2.0

- **The full Lucide catalog: 1,543 icons** (up from 251 hand-picked ones). Lucide exports 1,743 names, of which 200 are aliases pointing at identical artwork, so each drawing appears once.
- Catalog entries are stored in a compact encoded form and decoded on demand with a cache, which keeps the bundle at 273 KB instead of the ~450 KB the verbose shape would need.
- Verified performance with the larger catalog: picker opens in ~54 ms, a search keystroke resolves in ~2 ms, and only 72 icons render per page.
- Added a browser test that fails if opening or searching degrades beyond a fixed budget.

## 0.1.4

- **Fixed the plugin disappearing entirely.** Building with `--external:react` made esbuild emit a `require` shim that throws at load time in the browser, so the whole module failed to evaluate and the **Customize Project** menu entry (and the icon) vanished. React is now taken from the module factory's `require` argument, and the bundle contains no dynamic `require`.
- The icon is registered only when React is actually available; if the slot API is missing, the menu entry still appears without an icon instead of failing.
- Added a regression test asserting the built bundle contains no dynamic require shim.

## 0.1.3

- Switched the `contextMenu.icon` slot to React elements (`React.createElement`) so DSH can render it.

## 0.1.2

- Fixed missing icon on **Customize Project** context menu item — icon slot registration now uses the correct generator pattern and try/catch (matching `@sevenjustin/dsh-session-delete`), so the menu item no longer crashes on load.

## 0.1.1

- Fixed missing icon on **Customize Project** context menu item — now has a proper folder-with-wand icon matching native menu items.

## 0.1.0 (beta)

First public beta.

- Workspace menu action **Customize Project** that preserves the native sidebar.
- 251 searchable Lucide icons with categories and synonyms.
- Icon colors: preset swatches, native picker and hex input.
- Emoji project icons.
- Custom image uploads (PNG/JPEG/WebP), locally cropped to a 64×64 thumbnail,
  with optional circular crop and storage limits.
- Favorites and recently used icons and colors.
- Export and import settings as JSON.
- English and Simplified Chinese, with manual language override.
- Offline, no tracking, no conversation access.
- Unit tests (Vitest + jsdom), browser tests (Playwright), and a performance
  budget test.

Known limitations:

- Tested only on DSH `0.2.2-rc.5`, Windows Desktop.
- 251 icons in the catalog; more can be added via `scripts/build-icons.mjs`.
- Preferences are stored per browser origin, not synchronized between machines.

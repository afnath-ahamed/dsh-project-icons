# Contributing

Thanks for helping improve DSH Project Icons.

1. Fork the repository and create a branch: `feat/short-description` or `fix/short-description`.
2. Run `npm install`.
3. Make your change under `src/` (not in the generated `client.js`).
4. Run `npm test`, `npm run build` and `npm run test:browser`.
5. Open a pull request describing the change and the tests you ran.

## Guidelines

- Keep the plugin lightweight: no polling, no network requests, no new runtime dependencies.
- Preserve the native sidebar; decorate only the workspace icon slot.
- Handle failure gracefully: a bad preference must never break Harness.
- Add unit tests for logic and browser tests for UI behavior.
- Keep user-facing text in English and Simplified Chinese.
- Run `node scripts/build-icons.mjs` only if you intentionally change the icon catalog.

## Repository hygiene

`node scripts/analysis/dead-files.mjs` lists tracked files that nothing consumes —
not the bundle graph, tests, `package.json`, CI or docs. Run it before adding a
script or asset: an unreferenced file is either dead, or it needs documenting
here so the next person knows why it exists.

`node scripts/analysis/inventory.mjs` prints what ships inside the plugin: icon
count, emoji count and groups, preset colours and languages. Run it after
changing the catalog so the numbers in the README and the landing page stay true.

## Brand assets

- `icon.svg` — package icon, referenced by `package.json` and the README.
- `docs/picker.png` — the customization dialog screenshot shown in the README
  and on the landing page. Regenerate it with `npm run test:browser`; the last
  browser test captures it, pinned to Chromium so the file does not change
  depending on which browser happened to run.
- `docs/banner.svg` — source for the wide banner. Rendered to `docs/banner.png`
  by `node scripts/banner-to-png.mjs`; the PNG is uploaded by hand under
  **Settings → Social preview** so shared links show the banner. Both files are
  kept for that purpose and are not displayed in the README.
- `docs/logo.png` — 2× raster of `icon.svg`, displayed at 96 px in both READMEs
  so the header stays sharp on high-density screens.
- `docs/demo.gif` — the README demo, re-encoded from a screen recording of the
  browser fixture. It is by far the largest tracked asset, so it is downscaled to
  600 px and 64 colours; regenerate it with:

  ```sh
  ffmpeg -i recording.gif -vf "fps=8,scale=600:-1:flags=lanczos,palettegen=max_colors=64:stats_mode=diff" palette.png
  ffmpeg -i recording.gif -i palette.png \
    -lavfi "fps=8,scale=600:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=5" docs/demo.gif
  ```

  `stats_mode=diff` is what keeps it small: it weights the palette by what moves,
  which suits a UI demo whose background is nearly static. Without it the same
  settings cost ~860 KB instead of ~737 KB.

## Measurement scripts

These exist to back the numbers quoted in the README and CHANGELOG, and are not
part of the published package:

- `scripts/profile.mjs` — timing for opening the dialog, switching tabs and
  searching, with layout forced so the numbers include painting.
- `scripts/observer-cost.mjs` — cost of one sidebar mutation-observer pass on a
  large document.

Start a static server first: `node tests/browser/server.mjs`, then run the script.

## Commit messages

Use conventional prefixes: `feat:`, `fix:`, `perf:`, `docs:`, `test:`, `chore:`.

## Translations

Additional languages are welcome. Update the message dictionaries in
`src/picker.js` and keep English as the fallback.

# Contributing

Thanks for helping improve DSH Project Icons.

## Getting started

1. Fork and clone the repository. Create a branch such as
   `feat/short-description`, `fix/short-description`, or `docs/short-description`.
2. Use Node.js 22 or later. Run `npm ci` to install from the lockfile.
3. For plugin changes, edit `src/` and rebuild the generated `client.js`.
   Make documentation and test changes in their corresponding files.
4. For a fresh setup, install both Playwright browsers.

   ```sh
   npx playwright install chromium firefox
   ```

5. Build and run the checks below from the repository root. Build before the
   browser suites so the end-to-end tests exercise the current bundle.

   ```sh
   npm run build
   npm test
   npm run test:browser
   npx playwright test --browser=firefox
   ```

6. Review the diff for generated files, then commit. Open a pull request
   describing the change and the checks you ran.

Report suspected vulnerabilities privately using the instructions in
[SECURITY.md](SECURITY.md).

## Guidelines

- Keep the plugin lightweight. Avoid polling, network requests, and new runtime dependencies.
- Preserve the native sidebar and decorate only the workspace icon slot.
- Handle invalid preferences and storage failures gracefully.
- Add unit coverage for changed logic and browser coverage for changed UI behavior.
- Keep user-facing text in English and Simplified Chinese.
- Run `node scripts/build-icons.mjs` only for intentional icon catalog changes.

## Repository hygiene

Run `node scripts/analysis/dead-files.mjs` when adding scripts or assets. The
check reads the Git index, so stage new files before running it. Document
any asset used outside the repository, such as the GitHub social preview.

Run `node scripts/analysis/inventory.mjs` after changes to icons, emoji, preset
colors, or languages. Update counts in both READMEs and the landing page when
the figures change.

## Brand assets

- `icon.svg` is the package icon exported by `package.json`.
- `docs/logo.png` is the 2× raster of that icon displayed at 96 px in both READMEs.
- `docs/picker.png` is the Chromium screenshot used on the landing page and
  linked from both READMEs. The full Chromium suite can regenerate it.
  To refresh just this screenshot, run the following command.

  ```sh
  npm run test:browser -- --grep "captures the documentation screenshot"
  ```

- `docs/banner.svg` is the source for `docs/banner.png`. Regenerate it with
  `node scripts/banner-to-png.mjs`, then upload the PNG under
  **Settings → Social preview** on GitHub.
- `docs/demo.gif` shows the plugin in the browser fixture. To encode a new
  recording, replace `recording.gif` with your input path and run this command.

  ```sh
  ffmpeg -i "recording.gif" -filter_complex "[0:v]fps=8,scale=600:-1:flags=lanczos,split[frames][palette_input];[palette_input]palettegen=max_colors=64:stats_mode=diff[palette];[frames][palette]paletteuse=dither=bayer:bayer_scale=5" -loop 0 docs/demo.gif
  ```

  The recipe uses 8 fps, 600 px width, and a palette of up to 64 colors.
  `stats_mode=diff` focuses the palette on areas that change between frames.

## Measurement scripts

These scripts back the figures in the README and CHANGELOG. Start the local
fixture server with `node tests/browser/server.mjs`, then run either script
in a second terminal.

- `node scripts/profile.mjs` measures dialog opening, tab switching, and search.
- `node scripts/observer-cost.mjs` measures a sidebar observer pass.

## Commit messages

Use conventional prefixes such as `feat:`, `fix:`, `perf:`, `docs:`, `test:`,
or `chore:`.

## Default branch protection

GitHub requires a pull request for changes to `main` and blocks force pushes.
Make changes on a separate branch. To undo a change already on `main`, open
a pull request with a revert commit.

## Translations

Additional languages are welcome. Update the message dictionaries in
`src/picker.js` and keep English as the fallback. When adding a language,
also update language detection in `src/client.js`, picker options in
`src/picker.js`, preference normalization in `src/storage.js`, and language
reporting in `scripts/analysis/inventory.mjs`.

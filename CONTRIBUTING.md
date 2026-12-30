# Contributing

Thanks for helping improve DSH Project Icons.

Use [Issues](https://github.com/afnath-ahamed/dsh-project-icons/issues/new/choose)
for bugs and feature requests and [Discussions](https://github.com/afnath-ahamed/dsh-project-icons/discussions)
for questions. Discuss substantial changes in an issue first. Small fixes
can go straight to a pull request.

Report suspected vulnerabilities privately through [SECURITY.md](SECURITY.md).
Remove personal paths, workspace names, tokens and credentials from reports,
screenshots and test fixtures.

## Getting started

1. Fork the repository, clone your fork and create a branch such as
   `fix/sidebar-icon` or `docs/testing`.
2. Use Node.js 24.22.3 or newer in the 24.x line, or 26.13.1 or later
   (`^24.22.3 || >=26.13.1`). From the repository root, run the following.

   ```sh
   npm ci
   npx playwright install chromium firefox
   npm test
   ```

3. Edit plugin code in `src/`. Keep changes focused and add a regression
   test for each bug fix.
4. Follow [Testing](#testing) before opening a pull request. Review the
   generated `client.js` diff and commit bundle changes with the source.

## Guidelines

- Keep the plugin lightweight. Avoid polling, network requests, and new runtime dependencies.
- Preserve the native sidebar and decorate only the workspace icon slot.
- Handle invalid preferences and storage failures gracefully.
- Add unit coverage for changed logic and browser coverage for changed UI behavior.
- Keep user-facing text in English and Simplified Chinese.
- Run `node scripts/build-icons.mjs` only for intentional icon catalog changes.

## Testing

Run these commands in order to reproduce the local checks from
[CI](.github/workflows/ci.yml).

```sh
npm run verify
npx playwright test --browser=firefox
```

- `npm run verify` runs Vitest, builds `client.js`, runs Playwright in
  Chromium and inspects the npm package with `npm pack --dry-run`.
  The browser script also builds the React fixture needed by Firefox.
- The second command runs Firefox separately. After source changes, rebuild
  before running individual browser tests.
- Put logic tests in `tests/unit/` and UI workflows in `tests/browser/`.
  Check icon selection, persistence after reload and reset to the native icon.
- A separate Linux CI job installs Harness `0.4.0-rc.1` and the local plugin
  in a temporary `DSH_HOME`. It exercises the real sidebar in Chromium.
  Check that job before merging. Keep authenticated app URLs out of reports.

## Repository hygiene

Run `node scripts/analysis/dead-files.mjs` when adding scripts or assets. The
check reads the Git index, so stage new files before running it. Document
any asset used outside the repository, such as the GitHub social preview.

Run `node scripts/analysis/inventory.mjs` after changes to icons, emoji, preset
colors, or languages. Update counts in both READMEs and the landing page when
the figures change.

## Brand assets

- `icon.svg` is the package icon exported by `package.json`.
- `docs/logo.png` is the landing page favicon.
- Both READMEs display `docs/readme-banner.webp`. Review it separately
  when changing the banner. The PNG script only writes `docs/banner.png`.
- `docs/picker.png` is the Chromium screenshot used on the landing page and
  linked from both READMEs. The full Chromium suite can regenerate it.
  To refresh just this screenshot, run the following command.

  ```sh
  npm run build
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

These scripts back the figures in the README and CHANGELOG. Run `npm run build`
and `node scripts/build-test-react.mjs` first. Start the local fixture
server with `node tests/browser/server.mjs`, then run either script
in a second terminal.

- `node scripts/profile.mjs` measures dialog opening, tab switching, and search.
- `node scripts/observer-cost.mjs` measures a sidebar observer pass.

## Performance testing

Run `npm test` to check preference loading, decoration of 300 sidebar rows
and scaling as the row count grows. Investigate regressions before changing
thresholds. For performance changes, report the OS, Node version, workspace
size and before-and-after timings on the same machine.

## Release process

1. Update the version in `package.json` and `package-lock.json`. Move the
   relevant changelog entries under the new version. Update both READMEs
   when behavior, compatibility or published measurements change.
2. Run the checks in [Testing](#testing). Inspect the package file list and
   commit any changes to generated bundles with their source.
3. Merge the release pull request after CI passes. Tag the merged commit
   as `vX.Y.Z` and create a GitHub release with **What changed**,
   **Compatibility** and **Install** instructions.
4. After release approval, publish from a clean checkout of that tag with
   `npm publish --access public`. Replace `X.Y.Z` with the released version
   and compare `npm view dsh-project-icons@X.Y.Z version gitHead`
   with the release version and the commit shown by `git rev-list -1 vX.Y.Z`.

## Commit messages

Use a short, descriptive subject with a prefix such as `fix:`, `feat:`,
`docs:`, `test:`, `perf:`, or `chore:`.

## Pull requests

Explain the problem, the change and how you verified it. List the commands,
platforms and browsers you tested. For visual changes, include a screenshot
with synthetic workspace names. Summarize user-facing changes in
[CHANGELOG.md](CHANGELOG.md) under `Unreleased`, creating the section if needed.

## Default branch protection

GitHub requires a pull request for changes to `main` and blocks force pushes.
Make changes on a separate branch. To undo a change already on `main`, open
a pull request with a revert commit.

## Translations

Keep English and Simplified Chinese in sync. Plugin metadata and Overview
document paths live in `locale/en.json` and `locale/zh.json`. Use Markdown
for both READMEs so Harness can render their images and links.

Additional languages are welcome. Update the message dictionaries in
`src/picker.js` and keep English as the fallback. When adding a language,
also update language detection in `src/client.js`, picker options in
`src/picker.js`, preference normalization in `src/storage.js`, and language
reporting in `scripts/analysis/inventory.mjs`.

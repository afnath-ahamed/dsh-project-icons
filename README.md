<p align="center">
  <img src="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/logo.png" width="96" height="96" alt="DSH Project Icons logo">
</p>

<h1 align="center">DSH Project Icons</h1>

<p align="center">Give every DeepSeek Harness workspace its own icon, color or image.</p>

<p align="center">
  <a href="README.zh-CN.md">中文</a> ·
  <a href="https://www.npmjs.com/package/dsh-project-icons">npm</a> ·
  <a href="https://afnath-ahamed.github.io/dsh-project-icons/">Website</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/discussions">Discussions</a>
</p>

**Install in DeepSeek Harness:** Open **Plugins → Add plugin**, enter `dsh-project-icons`, install, and restart Harness.

![Demo: Open Customize Project, choose a teal rocket, and save it to the sidebar](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/demo.gif)

*Recorded with the plugin’s browser test fixture.* [View a still of the customization dialog](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/picker.png).

DSH Project Icons is a small, offline plugin for the DeepSeek Harness sidebar. It
keeps the native sidebar and only replaces the folder glyph of the projects you
customize. Everything else stays exactly as DSH rendered it.

> **Status: public beta.** Tested against DSH `0.2.2-rc.5` on Windows Desktop.
> Other versions and platforms are not yet verified.

## Features

- **1,543 built-in icons** with search, synonyms and categories — the whole Lucide set, with aliases deduplicated.
- **Icon colors** — 40 preset swatches, a native color picker or a hex value.
- **Emoji** as a project icon.
- **Your own image** (PNG, JPEG or WebP), cropped to a square on your device and
  stored as a 64×64 thumbnail. Optional circular crop.
- **Favorites and recent icons** for quick reuse.
- **Export / import** your settings as JSON.
- **English and Simplified Chinese**, following the Harness language with a manual override.
- **Offline and private** — no network requests, no telemetry, no access to conversations.

## Install

From the DeepSeek Harness GUI:

1. Open **Plugins → Add plugin**.
2. Enter `dsh-project-icons`.
3. Install, then restart Harness.

Or from a terminal:

```bash
dsh plugin --profile <profile> add dsh-project-icons
```

To install from a local checkout, point **Add plugin** at this directory instead.

## Usage

1. Hover a project in the sidebar.
2. Open the **⋯** menu.
3. Choose **Customize Project**.
4. Pick an icon, emoji or image; optionally choose a color.
5. Save. The icon updates immediately.

Reset returns a project to the native folder icon.

## Compatibility

| Environment | Status |
| --- | --- |
| DSH `0.2.2-rc.5`, Windows Desktop | ✅ Tested |
| DSH Web | Not yet verified |
| macOS / Linux | Not yet verified |

If the sidebar layout changes in a future DSH release, the plugin stops
decorating rows it no longer recognizes instead of interfering with the sidebar.

## Performance

Measured in Chromium with layout forced, so the numbers include the cost of
painting, not just the JavaScript that queues it:

| Action | Time |
| --- | --- |
| Open the dialog (warm) | ~6 ms |
| Open the dialog (first time in a session) | ~50 ms |
| Search keystroke | ~1–2 ms |
| Switch icon/emoji/image tabs | ~0.2–2 ms |
| 273 KB bundle; 72 icons per page, 48 emoji per page | |

`scripts/profile.mjs` reproduces these numbers against a dev server:

```bash
node tests/browser/server.mjs &
node scripts/profile.mjs
```

## Privacy

All preferences live in your browser's `localStorage`. Images are resized
locally and never uploaded. See [PRIVACY.md](PRIVACY.md).

## Development

Requires Node.js 22+.

```bash
npm install
npm test              # unit tests (Vitest + jsdom)
npm run build         # bundle client.js with esbuild
npx playwright install chromium
npm run test:browser  # browser tests (Playwright)
```

The icon catalog is generated from Lucide:

```bash
node scripts/build-icons.mjs
```

`client.js` is a build artifact; edit files under `src/` and rebuild.

## License

[MIT](LICENSE). Icon artwork comes from [Lucide](https://lucide.dev), including
Feather-derived icons. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

DSH Project Icons is an independent community plugin, not an official DeepSeek product.

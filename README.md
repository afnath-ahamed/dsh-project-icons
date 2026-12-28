<p align="center">
  <img src="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/logo.png" width="112" height="112" alt="DSH Project Icons logo">
</p>

<h1 align="center">DSH Project Icons</h1>

<p align="center">Customize DeepSeek Harness workspace icons, colors, emoji, and images while keeping the native sidebar.</p>

<p align="center">
  <strong>English</strong> · <a href="https://github.com/afnath-ahamed/dsh-project-icons/blob/main/README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/releases/latest"><img src="https://img.shields.io/github/v/release/afnath-ahamed/dsh-project-icons?style=flat-square&amp;label=release&amp;color=e05d44" alt="Latest GitHub release"></a>
  <a href="https://www.npmjs.com/package/dsh-project-icons"><img src="https://img.shields.io/npm/dm/dsh-project-icons?style=flat-square&amp;logo=npm&amp;label=downloads&amp;color=4c1" alt="Monthly npm downloads"></a>
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-e05d44?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/discussions"><img src="https://img.shields.io/badge/GitHub-discussions-0e8ac2?style=flat-square&amp;logo=github" alt="GitHub Discussions"></a>
</p>

<p align="center">
  <a href="https://afnath-ahamed.github.io/dsh-project-icons/">Website</a> ·
  <a href="#quick-start">Install</a> ·
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CHANGELOG.md">Changelog</a> ·
  <a href="https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/readme-banner.webp" width="880" alt="DSH Project Icons banner showing workspace customization features and the installation path">
</p>

**Public beta** · Tested with DeepSeek Harness `0.4.0-rc.1` on Windows Desktop.

---

## Overview

### Demo

<p align="center">
  <img src="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/demo.gif" width="600" alt="The Customize Project dialog changes a workspace folder to a teal rocket">
</p>

<p align="center">
  Recorded with the plugin’s browser test fixture. <a href="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/picker.png">View a still of the customization dialog</a>.
</p>

### Compatibility

| Environment | Status |
| --- | --- |
| DeepSeek Harness `0.4.0-rc.1` on Windows Desktop | Tested |
| DeepSeek Harness `0.4.0-rc.1` in a web browser (Chromium) | Tested |
| DeepSeek Harness `0.4.0-rc.1` on Linux (web app, driven in CI) | Tested |
| DeepSeek Harness `0.3.0-rc.2` on Windows Desktop | Tested up to plugin 0.2.9 |
| DeepSeek Harness `0.2.2-rc.5` on Windows Desktop | Tested up to plugin 0.2.7 |
| macOS | Unverified |

The web checks run in CI. The job installs Harness on a Linux runner, adds this
plugin, starts `dsh web`, and drives the sidebar with Playwright. It confirms the
menu entry, the picker, a single rendered glyph, reload persistence, and that
Reset restores the folder. See `.github/workflows/ci.yml` and
`scripts/ci/real-app-check.mjs`.

## Key Features

- **1,543 Lucide icons** with search, categories, and synonyms. Duplicate aliases are removed.
- **40 preset colors**, a system color picker, and hex input.
- **Emoji and custom images.** PNG, JPEG, and WebP files are cropped to a square and resized locally to 64×64 thumbnails. Circular cropping is optional.
- **Favorites and recent icons**, plus JSON import and export for your settings.
- **English and Simplified Chinese.** Follow the Harness language or switch manually.

## Getting Started

### Quick start

1. In DeepSeek Harness, open **Plugins → Add plugin**.
2. Enter `dsh-project-icons`, install it, and restart Harness.
3. Open a workspace’s **⋯** menu and choose **Customize Project**.
4. Pick an icon, color, emoji, or image and click **Save**.

To restore the default folder icon, open **Customize Project**, choose **Reset**, and click **Save**.

### Install from a terminal or local checkout

If you use the Harness CLI, replace `PROFILE_NAME` with the profile you use.

```sh
dsh plugin --profile PROFILE_NAME add dsh-project-icons
```

For a local checkout, select the repository directory in **Plugins → Add plugin**.

## Architecture & Performance

- **Client bundle:** Minified browser IIFE (`client.js`, built with `esbuild`, zero runtime dependencies; `index.js` is an intentional host no-op).
- **DSH integration:** Registers a `workspace` context menu entry and `contextMenu.icon` slot via the host’s React instance, keeping native sidebar rows intact.
- **Testing:** 22 unit tests (**Vitest + jsdom**) and 39 browser tests (**Playwright** on Chromium & Firefox).

The built client is about **273 KiB**. The picker renders **72 icons** or **48 emoji** per page. These are approximate measurements from the local Chromium fixture with style and layout forced.

| Action | Time |
| --- | --- |
| Open the dialog for the first time | ~50 ms |
| Open the dialog again | ~6 ms |
| Search keystroke | ~1–2 ms |
| Switch tabs | ~0.2–2 ms |

To reproduce the measurements, start `node tests/browser/server.mjs` in one terminal, then run `node scripts/profile.mjs` in a second terminal.

## Project Directory Tree

```text
dsh-project-icons/
├── src/
│   ├── client.js          # Client entry & contextMenu.icon slot registration
│   ├── integration.js     # Workspace menu entry, row decoration & MutationObserver
│   ├── picker.js          # Customize Project dialog (icons, emoji, image, favorites, i18n)
│   ├── picker.css         # Dialog styling & CSS rule hiding native folder glyph
│   ├── icons.js           # Compact icon catalog decoder & memoized renderer
│   ├── icon-catalog.js    # Generated 1,543 Lucide icon catalog
│   ├── render.js          # Renders icon / emoji / image / default styles into DOM nodes
│   └── storage.js         # localStorage state, defaults, import & export
├── tests/
│   ├── unit/              # Vitest + jsdom unit tests
│   └── browser/           # Playwright E2E, picker & bundle tests (Chromium + Firefox)
├── scripts/               # Icon builder, React fixture, profiling & dead-file analysis
├── docs/                  # GitHub Pages site, logo, banner, demo GIF & screenshots
├── index.js               # Host-side plugin entry (intentional no-op)
├── client.js              # Generated esbuild browser bundle
├── cordis.patch.yml       # Auto-profile patch for `dsh plugin add`
└── package.json           # Package metadata, engines.dsh range & scripts
```

## Privacy & Security

The plugin runs offline and stores appearance preferences in your browser’s `localStorage`. It resizes images on your device, sends no telemetry, and does not access conversations. See the [privacy notes](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/PRIVACY.md).

### Help and contributing

- [Report a bug or request a feature](https://github.com/afnath-ahamed/dsh-project-icons/issues/new/choose).
- [Ask a question in Discussions](https://github.com/afnath-ahamed/dsh-project-icons/discussions).
- [Read the contributor guide](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CONTRIBUTING.md) for setup, build, and tests.
- [Report security issues privately](https://github.com/afnath-ahamed/dsh-project-icons/security/policy).

## License

[MIT](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/LICENSE). Artwork comes from [Lucide](https://lucide.dev), including Feather-derived icons. See the [third-party notices](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/THIRD_PARTY_NOTICES.md).

DSH Project Icons is an independent community plugin.

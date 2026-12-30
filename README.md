# DSH Project Icons

Customize DeepSeek Harness workspace icons, colors, emoji, and images while keeping the native sidebar.

**English** · [简体中文](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/README.zh-CN.md)

[![Latest GitHub release](https://img.shields.io/github/v/release/afnath-ahamed/dsh-project-icons?style=flat-square&label=release&color=e05d44)](https://github.com/afnath-ahamed/dsh-project-icons/releases/latest) [![Monthly npm downloads](https://img.shields.io/npm/dm/dsh-project-icons?style=flat-square&logo=npm&label=downloads&color=4c1)](https://www.npmjs.com/package/dsh-project-icons) [![MIT license](https://img.shields.io/badge/license-MIT-e05d44?style=flat-square)](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/LICENSE) [![GitHub discussions](https://img.shields.io/badge/GitHub-discussions-0e8ac2?style=flat-square&logo=github)](https://github.com/afnath-ahamed/dsh-project-icons/discussions)

[Website](https://afnath-ahamed.github.io/dsh-project-icons/) · [Install](#quick-start) · [Changelog](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CHANGELOG.md) · [Contributing](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CONTRIBUTING.md)

![DSH Project Icons banner showing workspace customization features and the installation path](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/readme-banner.webp)

**Public beta** · Tested with DeepSeek Harness `0.4.0-rc.1` on Windows Desktop.

---

## Overview

### Demo

![The Customize Project dialog changes a workspace folder to a teal rocket](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/demo.gif)

Recorded in the DeepSeek Harness web app. [Watch the customization demo](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/demo.gif).

### Compatibility

| Environment | Requirement or test coverage |
| --- | --- |
| Windows Desktop | Tested with DeepSeek Harness `0.4.0-rc.1`. |
| Web browser | Tested with DeepSeek Harness `0.4.0-rc.1` in Chromium. |
| Linux | CI tests the DeepSeek Harness `0.4.0-rc.1` web app in Chromium using Playwright to verify the project icon picker and confirm that icons persist after reload. |
| Windows Desktop | Tested with DeepSeek Harness `0.3.0-rc.2` up to plugin version `0.2.9`. |
| Windows Desktop | Tested with DeepSeek Harness `0.2.2-rc.5` up to plugin version `0.2.7`. |
| macOS | Unverified. |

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

The built client is about **273 KiB**. The picker renders **72 icons** or **48 emoji** per page. These are approximate measurements from the local Chromium fixture with style and layout forced.

| Action | Time |
| --- | --- |
| Open the dialog for the first time | ~50 ms |
| Open the dialog again | ~6 ms |
| Search keystroke | ~1–2 ms |
| Switch tabs | ~0.2–2 ms |

To reproduce the measurements, start `node tests/browser/server.mjs` in one terminal, then run `node scripts/profile.mjs` in a second terminal.

### Testing

The suite includes 22 unit tests with Vitest and jsdom and 39 browser tests with Playwright in Chromium and Firefox.

The [CI workflow](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/.github/workflows/ci.yml) runs [web app tests](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/scripts/ci/real-app-check.mjs) that verify the icon picker opens, only one icon appears after saving, the custom icon persists after reload, and **Reset** restores the default folder icon.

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

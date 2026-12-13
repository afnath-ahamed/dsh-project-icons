<img src="https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/logo.png" width="64" height="64" alt="DSH Project Icons logo">

# DSH Project Icons

Customize DeepSeek Harness workspace icons, colors, emoji, and images while keeping the native sidebar.

**English** · [简体中文](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/README.zh-CN.md)

**Public beta** · Tested with DeepSeek Harness `0.2.2-rc.5` on Windows Desktop.

## Quick start

1. In DeepSeek Harness, open **Plugins → Add plugin**.
2. Enter `dsh-project-icons`, install it, and restart Harness.
3. Open a workspace’s **⋯** menu and choose **Customize Project**.
4. Pick an icon, color, emoji, or image and click **Save**.

To restore the default folder icon, open **Customize Project**, choose **Reset**,
and click **Save**.

## Demo

![The Customize Project dialog changes a workspace folder to a teal rocket](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/demo.gif)

Recorded with the plugin’s browser test fixture.
[View a still of the customization dialog](https://raw.githubusercontent.com/afnath-ahamed/dsh-project-icons/main/docs/picker.png).

## Features

- **1,543 Lucide icons** with search, categories, and synonyms. Duplicate aliases are removed.
- **40 preset colors**, a system color picker, and hex input.
- **Emoji and custom images.** PNG, JPEG, and WebP files are cropped to a square
  and resized locally to 64×64 thumbnails. Circular cropping is optional.
- **Favorites and recent icons**, plus JSON import and export for your settings.
- **English and Simplified Chinese.** Follow the Harness language or switch manually.

## Compatibility

| Environment | Status |
| --- | --- |
| DeepSeek Harness `0.2.2-rc.5` on Windows Desktop | Tested |
| DeepSeek Harness Web | Unverified |
| macOS or Linux | Unverified |

## Install from a terminal or local checkout

If you use the Harness CLI, replace `PROFILE_NAME` with the profile you use.

```sh
dsh plugin --profile PROFILE_NAME add dsh-project-icons
```

For a local checkout, select the repository directory in **Plugins → Add plugin**.

## Privacy

The plugin runs offline and stores appearance preferences in your browser’s
`localStorage`. It resizes images on your device, sends no telemetry, and does
not access conversations. See the [privacy notes](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/PRIVACY.md).

## Performance

The built client is about **273 KiB**. The picker renders **72 icons** or
**48 emoji** per page. These are approximate measurements from the local
Chromium fixture with style and layout forced.

| Action | Time |
| --- | --- |
| Open the dialog for the first time | ~50 ms |
| Open the dialog again | ~6 ms |
| Search keystroke | ~1–2 ms |
| Switch tabs | ~0.2–2 ms |

To reproduce the measurements, start `node tests/browser/server.mjs` in one
terminal, then run `node scripts/profile.mjs` in a second terminal.

## Help and contributing

[npm](https://www.npmjs.com/package/dsh-project-icons) · [Website](https://afnath-ahamed.github.io/dsh-project-icons/) · [Changelog](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CHANGELOG.md)

- [Report a bug or request a feature](https://github.com/afnath-ahamed/dsh-project-icons/issues/new/choose).
- [Ask a question in Discussions](https://github.com/afnath-ahamed/dsh-project-icons/discussions).
- [Read the contributor guide](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/CONTRIBUTING.md) for setup, build, and tests.
- [Report security issues privately](https://github.com/afnath-ahamed/dsh-project-icons/security/policy).

## License

[MIT](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/LICENSE). Artwork comes from [Lucide](https://lucide.dev),
including Feather-derived icons. See the
[third-party notices](https://github.com/afnath-ahamed/dsh-project-icons/blob/main/THIRD_PARTY_NOTICES.md).

DSH Project Icons is an independent community plugin.

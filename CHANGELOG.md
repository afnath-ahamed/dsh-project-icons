# Changelog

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

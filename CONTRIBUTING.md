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

## Commit messages

Use conventional prefixes: `feat:`, `fix:`, `perf:`, `docs:`, `test:`, `chore:`.

## Translations

Additional languages are welcome. Update the message dictionaries in
`src/picker.js` and keep English as the fallback.

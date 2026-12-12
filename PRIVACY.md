# Privacy

DSH Project Icons is designed to keep your data on your machine.

## What the plugin stores

Only appearance preferences, in your browser's `localStorage` under
`dsh-project-icons:state:v1`:

- per-workspace icon, emoji or image thumbnail and color,
- favorite and recently used icons,
- recently used colors,
- your language preference.

## What it never does

- No network requests. The plugin works fully offline.
- No analytics, telemetry or tracking.
- No access to conversation contents, messages or prompts.
- No access to API keys, tokens, cookies or credentials.
- No access to workspace files.
- No background processes or shell commands.

## Images

Uploaded images are read locally, cropped to a square and re-encoded to a
64×64 PNG thumbnail in the browser. The original file is not copied or stored,
and nothing is uploaded anywhere. SVG and remote URLs are rejected.

## Removing your data

- Reset individual projects in the customization dialog.
- Disable or uninstall the plugin; preferences stay in `localStorage` until
  cleared.
- Clear site data for the Harness origin in your browser settings to delete
  everything at once.

## Contact

For privacy questions, open an issue in the repository.

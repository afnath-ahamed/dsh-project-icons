# Security policy

## Reporting a vulnerability

Please report security issues privately through GitHub's **Security → Report a
vulnerability** form rather than a public issue. Include the affected version,
steps to reproduce and impact. You can expect an initial response within a
reasonable time; fixes are released as patch versions.

## Scope

DSH Project Icons runs in the Harness browser client. It processes user-provided
images and JSON imports, so the following are in scope:

- unsafe image or JSON handling,
- injection through imported settings,
- unintended access to data outside `localStorage`,
- denial of service through crafted imports.

## Design notes

- Image uploads accept only PNG, JPEG and WebP, are dimension-checked before
  decoding, and are re-encoded through a canvas.
- Imported settings are normalized field by field; unknown values are dropped.
- The plugin never executes imported content and never fetches remote URLs.

# Security Policy

## Reporting a vulnerability

Please report suspected vulnerabilities privately through the repository's
[Security Advisories](https://github.com/afnath-ahamed/dsh-project-icons/security/advisories)
page. Select **Report a vulnerability**. Keep vulnerability details out of
public issues and discussions.

Include the affected plugin version, the DeepSeek Harness version and
platform, steps to reproduce, and the observed impact. Remove personal
data and secrets from any attachments.

The maintainer will review the report and follow up in the private thread.

## Scope

DSH Project Icons runs in the DeepSeek Harness browser client. Reports in
scope include:

- Unsafe handling of image uploads or imported JSON settings.
- Injection through imported settings.
- Unintended access to Harness data or to storage outside the plugin's own settings.
- Denial of service caused by oversized or malformed imports.

## Design notes

- Direct PNG, JPEG, and WebP uploads are checked for dimensions before
  decoding and re-encoded locally as PNG thumbnails.
- Images embedded in imported JSON go through separate validation.
- Imported settings are normalized field by field and treated as data.
- The plugin uses local image data and does not fetch remote image URLs.

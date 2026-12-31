# GitHub Actions Workflows

This directory contains the automation pipelines for Phoenix Code.

- `ci.yml` runs the Node.js engine tests across Windows, macOS and Linux with Node.js 22 and 24.
- `release.yml` builds the Windows installer, macOS packages, ZXP extension and vector-logo archive, then publishes the GitHub release.

The current release target is **v1.2.2**. Do not change release version references independently; keep them aligned with `package.json`, `package-lock.json`, the CEP manifest and installer scripts.

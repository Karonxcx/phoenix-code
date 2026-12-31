# Build and Test Scripts

This directory contains project maintenance scripts.

- `build-releases.sh`: builds macOS packages, the ZXP archive and vector-logo archive; invokes NSIS for the Windows installer.
- `build-icons.py`: generates platform icon formats from source artwork.
- `generate-logo.js`: creates logo assets.
- `test-engine.js`: runs barcode, QR Designer and mocked Illustrator-host regression tests.
- `install-*.sh` / `install-*.bat` and `uninstall-*.sh` / `uninstall-*.bat`: platform helper scripts.

Run `npm ci` followed by `npm test` before preparing a release. Keep the build version synchronized with the current release, **1.2.2**.

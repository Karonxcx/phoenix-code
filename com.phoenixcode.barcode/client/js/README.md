# Client JavaScript

This directory contains the browser-side application logic.

- `app.js`: panel interactions, settings, QR Designer and communication with the Illustrator host.
- `vector-engine.js`: vector geometry generation and SVG-related operations.
- `symbologies.js`: symbology metadata and supported format definitions.
- `bwip-js-min.js`: bundled barcode engine.
- `CSInterface.js`: Adobe CEP client bridge.

The v1.2.2 QR changes must remain covered by the regression tests in `scripts/test-engine.js`.

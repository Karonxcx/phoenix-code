# Extension Client

This directory contains the Phoenix Code panel interface.

- `index.html` defines the panel structure and About dialog.
- `css/` contains panel styling and responsive layouts.
- `js/` contains the barcode/QR generation UI, symbology metadata, vector engine and CEP client bridge.
- `assets/` contains interface logos and icons.

QR codes are generated without a center logo by default. The v1.2.2 QR finder fix uses explicit knockout geometry so the white finder details remain visible in Illustrator.

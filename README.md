<p align="center">
  <img src="assets/phoenix-code-logo-badge.svg" alt="Phoenix Code vector barcode and QR studio logo" width="360" />
</p>

<h1 align="center">Phoenix Code v1.2.2</h1>

<p align="center">
  <strong>Professional barcode and QR code design directly inside Adobe Illustrator.</strong><br />
  <sub>Cross-platform CEP extension for Windows and macOS • Developer: <a href="https://github.com/Karonxcx">Karonxcx</a></sub>
</p>

<p align="center">
  <img alt="Adobe Illustrator" src="https://img.shields.io/badge/Adobe%20Illustrator-CC%202019%E2%80%932027%2B-FF7C00?style=flat-square" />
  <img alt="Platforms" src="https://img.shields.io/badge/Platforms-Windows%20%7C%20macOS-181820?style=flat-square" />
  <img alt="Vector output" src="https://img.shields.io/badge/Output-Editable%20Vector%20Artwork-F24405?style=flat-square" />
  <img alt="Symbologies" src="https://img.shields.io/badge/Symbologies-111-22C55E?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" />
</p>

---

## Overview

Phoenix Code is an Adobe Illustrator CEP extension for creating production-ready 1D barcodes and 2D codes as editable vector artwork. It combines a barcode engine, a QR design workspace, batch generation and print-prepress controls in one responsive panel.

The extension is designed for packaging, labels, publishing, logistics, retail and graphic-production workflows. Code generation runs locally; an internet connection is not required for normal generation.

## Interface previews

The screenshots below document the current project interface and its responsive layouts.

<p align="center">
  <img src="docs/screenshots/ui-wide-studio.png" alt="Phoenix Code wide studio interface with vector preview and controls" width="92%" />
</p>

<p align="center">
  <img src="docs/screenshots/ui-docked-panel.png" alt="Phoenix Code standard docked Illustrator panel" width="46%" />
  &nbsp;
  <img src="docs/screenshots/ui-compact-300px.png" alt="Phoenix Code compact narrow panel layout" width="46%" />
</p>

<p align="center">
  <img src="docs/screenshots/ui-about-modal.png" alt="Phoenix Code About dialog and developer information" width="48%" />
  &nbsp;
  <img src="docs/screenshots/vector-samples.png" alt="Examples of generated vector barcode artwork" width="48%" />
</p>

> Screenshots are interface previews. For platform-specific installation and compatibility notes, see the sections below.

## Main capabilities

### 1D and 2D symbologies

- **111 symbologies** across retail, logistics, publishing, healthcare, pharmaceutical, postal and 2D use cases.
- 1D formats include EAN/UPC, Code 128, GS1-128, Code 39, ITF, Codabar, MSI Plessey and other industrial formats.
- 2D formats include QR Code, Micro QR, rMQR, Data Matrix, GS1 DataMatrix, PDF417, Aztec, MaxiCode, DotCode and additional formats.
- QR content helpers for URLs, plain text, Wi-Fi, vCard, email, phone, SMS, WhatsApp, GPS, calendar events and SEPA payment data.

### QR Designer

- Module styles: square, rounded, dots, diamond and Phoenix bars.
- Finder-pattern styles: square, rounded, circle and Phoenix wing.
- QR codes are generated **without a center logo by default**.
- Choose one of the built-in Phoenix marks or import a custom SVG logo when needed.
- Import support covers simple SVG geometry such as polygons, rectangles, circles and ellipses. Convert complex SVG paths to supported simple shapes before importing.
- Selecting a custom logo enables high error correction automatically; verify the final code with the target scanning devices and print process.
- Four-module quiet zone by default, with configurable settings.

### Vector artwork and prepress

- Generates editable Illustrator vector paths rather than raster barcode images.
- Configurable dimensions, units, magnification, rotation, margins, frames and human-readable text.
- Text can be converted to outlines or kept editable, depending on the selected workflow.
- Color controls include CMYK, RGB/HEX, spot colors and registration color.
- Print-oriented options include black overprint and Bar Width Reduction (BWR).
- Dedicated Phoenix Code layer and vector preview tools.

### Batch production and workflow

- Batch / series generation with CSV import and visual preview.
- Built-in packaging and GS1 presets, plus locally saved custom presets.
- Recent-code history and saved interface preferences.
- French and English interface, responsive panel density and light/dark themes.
- Keyboard shortcuts: `Ctrl/⌘ + Enter` to insert, `Ctrl/⌘ + S` to export SVG, `Ctrl/⌘ + Shift + C` to copy SVG, `Ctrl/⌘ + K` to search and `Esc` to close dialogs.

## Compatibility

- **Adobe Illustrator:** CC 2019 and later, subject to the host application's CEP support.
- **Windows:** Windows 10 and Windows 11.
- **macOS:** Intel and Apple Silicon systems. The extension runs within Adobe Illustrator; the installer package includes the macOS installation helpers.
- **Extension type:** Adobe CEP panel.

Compatibility can vary with individual Illustrator releases and operating-system security policies. Test the extension in the target production environment before deployment.

## Download

Go to **[GitHub Releases](https://github.com/Karonxcx/phoenix-code/releases)** and download the package for your operating system.

| Package | Platform | Purpose |
| --- | --- | --- |
| `Phoenix_Code_Setup_Win_v1.2.2.exe` | Windows 10 / 11 | Windows installer |
| `Phoenix_Code_Setup_Mac_v1.2.2.dmg` | macOS | Disk image installer |
| `Phoenix_Code_Setup_Mac_v1.2.2.zip` | macOS | ZIP installation package |
| `Phoenix_Code_v1.2.2.zxp` | CEP | ZXP extension package |
| `Phoenix_Code_Vector_Logos_v1.2.2.zip` | All | Vector logo assets |

> **Phoenix Code v1.2.2 is published.** All five packages are available in the [v1.2.2 release](https://github.com/Karonxcx/phoenix-code/releases/tag/v1.2.2).

## Installation

### Windows

1. Quit Adobe Illustrator.
2. Download and run `Phoenix_Code_Setup_Win_v1.2.2.exe`.
3. Follow the installer instructions.
4. Restart Illustrator and open **Window → Extensions (Legacy) → Phoenix Code — Barcodes & QR**.

### macOS

1. Quit Adobe Illustrator completely (`Cmd + Q`).
2. Download and open `Phoenix_Code_Setup_Mac_v1.2.2.dmg` or the ZIP package.
3. Launch **Installer Phoenix Code.app**. If macOS blocks the app, use Finder's **Open** command from the context menu and follow the system prompts.
4. Restart Illustrator and open **Window → Extensions (Legacy) → Phoenix Code — Barcodes & QR**.

The installer enables the Adobe CEP debug setting required by this extension. Only install software from a source you trust.

## Latest release: v1.2.2

This release fixes QR finder-pattern rendering in Illustrator by using explicit white knockout shapes and preventing those white shapes from overprinting. Regression tests cover all 60 QR Designer style combinations and the Illustrator host overprint behavior. The QR Designer creates codes without a center logo by default; a built-in or supported custom SVG logo can be added deliberately.

See the full [v1.2.2 release notes and downloads](https://github.com/Karonxcx/phoenix-code/releases/tag/v1.2.2).

## Development

Requirements: Node.js 22 or later, npm, Python 3 and (for the Windows installer build) NSIS.

```bash
npm ci
npm test
npm run build:releases
```

The test suite validates the barcode engine, QR designer logic, presets, compatibility-sensitive JavaScript and mocked Illustrator host behavior. It does not replace manual testing inside Illustrator or physical QR/barcode scanning tests.

## Project structure

- `com.phoenixcode.barcode/` — CEP extension source (client UI, host integration and manifest).
- `assets/` — application icons, installer artwork and vector logos.
- `docs/screenshots/` — interface screenshots used in project documentation.
- `installer/windows/` — Windows NSIS installer definition.
- `scripts/` — build, install, uninstall, icon-generation and test utilities.
- `.github/workflows/` — continuous integration and release automation.

## Author

**Karonxcx** — [GitHub profile](https://github.com/Karonxcx)

Phoenix Code is part of the Phoenix creative-production suite.

## Licensing

The original Phoenix Code source is released under the [MIT License](LICENSE). Third-party components retain their own licenses; see [Third-Party Notices](licenses/README.md). The QR Code name is a registered trademark of DENSO WAVE INCORPORATED.

Project documentation, repository presentation and release notes are maintained in English.

## Contributing and project guide

See [CONTRIBUTING.md](CONTRIBUTING.md) for reporting issues and submitting changes, and the [project guide](docs/PROJECT_GUIDE.md) for usage and development notes.

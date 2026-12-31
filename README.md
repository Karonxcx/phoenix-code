<p align="center">
  <img src="assets/phoenix-code-logo-badge.svg" alt="Phoenix Code — Vector Barcode & QR Studio" width="380" />
</p>

<h1 align="center">Phoenix Code v1.2</h1>

<p align="center">
  <strong>Adobe Illustrator Extension (Windows &amp; macOS) — 100% Vector Barcode Generator (111 symbologies) &amp; QR Code Designer</strong><br />
  <sub>Developed by <a href="https://github.com/Karonxcx"><strong>AMRANI Hani (@Karonxcx)</strong></a> • Phoenix Suite</sub>
</p>

<p align="center">
  <img alt="Adobe Illustrator" src="https://img.shields.io/badge/Adobe%20Illustrator-CC%202019%E2%80%932027%2B-FF7C00?style=flat-square" />
  <img alt="Platforms" src="https://img.shields.io/badge/Platforms-Windows%20.exe%20%7C%20macOS%20.dmg-181820?style=flat-square" />
  <img alt="100% Vector" src="https://img.shields.io/badge/Output-100%25%20Vector%20CMYK%20%2F%20RGB%20%2F%20Spot-F24405?style=flat-square" />
  <img alt="Symbologies" src="https://img.shields.io/badge/Symbologies-111%20%2D%201D%20%26%202D%20Codes-22C55E?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" />
</p>

---

## Responsive Interface Preview & About Window

Phoenix Code automatically adapts to Adobe Illustrator panel sizes and workspace layouts:

- **Ultra-narrow docked panel (`280–355 px`)**: compact interface with no horizontal overflow.
- **Standard panel (`356–759 px`)**: fluid single-column layout with a fixed bottom action bar.
- **Wide Studio / Dual Display / 4K mode (`≥ 760 px`)**: **two-column layout** with a large interactive vector preview (50–250% zoom), **live ISO/WCAG contrast indicator**, prepress telemetry and actions on the left, and full settings on the right.
- **About window (`ⓘ`)**: developer card (**AMRANI Hani**), real-time diagnostics (Illustrator, panel, engine), keyboard shortcuts and direct access to Releases.

<p align="center">
  <img src="docs/screenshots/ui-wide-studio.png" alt="Phoenix Code v1.2 — Responsive Wide Studio Mode" width="88%" />
</p>

<p align="center">
  <img src="docs/screenshots/ui-about-modal.png" alt="Phoenix Code v1.2 — About Window" width="44%" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/ui-docked-panel.png" alt="Phoenix Code v1.2 — Docked Panel" width="42%" />
</p>

<p align="center">
  <img src="docs/screenshots/vector-samples.png" alt="100% Vector Output Samples" width="76%" />
</p>

---

## Key Features

### Native 100% Vector Output & Professional Prepress in Adobe Illustrator

- **Pure vector paths**: every 1D bar is a closed, filled rectangle (`PathItem`, no fragile strokes); 2D codes use **transparent paths (`CompoundPathItem`)** and precise Bézier curves (QR ring holes, MaxiCode targets, Swiss QR clipping mask).
- **Outlined or editable text**: **outlined text (OCR-B / OCR-A)** by default to avoid font issues in print production, or **editable text (`PointText`)**, with Y-position (`Below`/`Above`/`Centered`), offset, tracking, alternative text and **independent text color**.
- **Print color management**: **100% pure black (`K=100` CMYK)** by default, custom CMYK, RGB/Hex, **Spot Color (Spot / Pantone)** automatically created in Illustrator's swatches, and **Registration** color.
- **Prepress & scan-quality tools**:
  - **Live ISO/WCAG contrast indicator** (`✓ Contrast 21.0:1 • ISO`) and one-click **Invert Colors (`⇄ Invert`)**.
  - One-click **black overprint (`fillOverprint`)** to prevent white gaps caused by misregistration in offset/flexographic printing.
  - **Bar Width Reduction — BWR (`inkspread`)** to compensate for ink gain.
  - **10 built-in Packaging & GS1 presets + saved custom presets** (`+ Save`), scale factor `25–400%`, vector frame, **Fit to Selection**, dedicated `Phoenix Code` layer and `CompoundPathItem` merging.

### 111 Universal Symbologies (100% Offline)

- **QR & 2D (25)**: QR Code (+ Designer Studio), Micro QR, rMQR, Swiss QR, GS1 QR, GS1 Digital Link QR, Data Matrix (square, rectangular, DMRE, GS1), PDF417, Compact PDF417, MicroPDF417, Aztec Code (Standard, Compact, Runes), MaxiCode (UPS), DotCode, GS1 DotCode, Han Xin, Code One, Ultracode, D3 AQR.
- **Retail & Publishing (11)**: EAN-13, EAN-8, UPC-A, UPC-E, ISBN, ISSN, ISMN, EAN-14, EAN-5, EAN-2, Marks & Spencer.
- **Logistics & Industrial 1D (30)**: Code 128, GS1-128, SSCC-18, Code 39/93 (+ Extended), ITF, ITF-14, Codabar, Code 11, Code 25 / Industrial / IATA / Matrix / COOP / Datalogic 2 of 5, MSI Plessey, Plessey UK, Telepen, PosiCode, Codablock F, Code 16K, Code 49, Channel Code, BC412.
- **GS1 DataBar & Composites (21)**: DataBar Omnidirectional, Stacked, Truncated, Limited, Expanded, Coupon and all GS1 Composite variants.
- **Pharmaceutical & Healthcare (13)**: Pharmacode (1 & 2-track), Code 32, PZN, HIBC (Code 39, Code 128, Data Matrix, PDF417, QR, Aztec, Codablock F).
- **Postal (11)**: USPS Intelligent Mail, POSTNET, PLANET, Royal Mail 4-State & Mailmark 2D, Australia Post, PostNL KIX, Japan Post, Deutsche Post Identcode & Leitcode, Flattermarken.

### QR Designer Studio, CSV Batch Processing & Keyboard Shortcuts

- **11 QR content assistants**: URL, Text, Wi-Fi, vCard 3.0, Email, Phone, SMS, WhatsApp, GPS, **Calendar Event (`vEvent`)** and **SEPA Payment (`EPC QR`)**.
- **Custom vector styles**: 5 module shapes (`Square`, `Rounded`, `Dots`, `Diamond`, `Phoenix Bars`), 4 finder styles (`Square`, `Rounded`, `Circle`, `Phoenix Wing`), dedicated accent color, and a **vector Phoenix Code barcode logo** in the center (automatic `H 30%` correction).
- **Batch / Series + CSV import**: vector grid for up to 100 codes with instant visual preview.
- **Keyboard shortcuts**: `Ctrl/⌘ + ↵` Insert • `Ctrl/⌘ + S` Export SVG • `Ctrl/⌘ + ⇧ + C` Copy SVG • `Ctrl/⌘ + K` Search • `Esc` Close dialog.
- **Bilingual FR / EN interface**, density settings (**Auto / Compact / Comfortable**), history (last 15 codes) and automatically saved preferences.

---

## Download & Installation

Visit the **[Releases](../../releases/latest)** page and download the installer for your operating system:

### Windows (10 / 11) — `.exe` Installer

1. Close Adobe Illustrator.
2. Download and run **`Phoenix_Code_Setup_Win_v1.2.0.exe`**.
3. Follow the installation wizard (automatically enables Adobe CEP `CSXS 8–16`, installs the extension, vector logos and Windows uninstaller).
4. Restart Adobe Illustrator → **`Window > Extensions (Legacy) > Phoenix Code — Barcodes & QR`**.

### macOS (Apple Silicon M1–M4 & Intel) — `.dmg` or `.zip`

1. Quit Adobe Illustrator completely (`Cmd + Q`).
2. Download **`Phoenix_Code_Setup_Mac_v1.2.0.dmg`** *(or `Phoenix_Code_Setup_Mac_v1.2.0.zip`)*.
3. Open it, then double-click **`Install Phoenix Code.app`** *(right-click → Open if Gatekeeper asks for confirmation)* or **`Install Phoenix Code.command`**.
4. Restart Adobe Illustrator → **`Window > Extensions (Legacy) > Phoenix Code — Barcodes & QR`**.

---

## Development & Testing

```bash
npm install
npm test                         # Tests 111 symbologies, QR Designer, presets, ES3 & Illustrator DOM
npm run build:releases           # Builds Phoenix_Code_Setup_Win.exe, Mac ZIP, ZXP & logos
```

---

## Developer / Author

**AMRANI Hani** — [@Karonxcx](https://github.com/Karonxcx)

Part of the **Phoenix** suite for creative professionals and graphic production, alongside [Phoenix Prepress](https://github.com/Karonxcx/phoenix-prepress) and [Phoenix Vision](https://github.com/Karonxcx/PhoenixVision).

## License

Distributed under the **MIT License** — © 2026 **AMRANI Hani** — see [LICENSE](LICENSE).

<p align="center">
  <img src="assets/phoenix-code-logo-badge.svg" alt="Phoenix Code — Vector Barcode & QR Studio" width="380" />
</p>

<h1 align="center">Phoenix Code v1.2</h1>

<p align="center">
  <strong>Extension Adobe Illustrator (Windows &amp; macOS) — Générateur 100% Vectoriel de Codes-Barres (111 types) &amp; QR Codes Designer</strong><br />
  <sub>Développé par <a href="https://github.com/Karonxcx"><strong>AMRANI Hani (@Karonxcx)</strong></a> • Phoenix Suite</sub>
</p>

<p align="center">
  <img alt="Adobe Illustrator" src="https://img.shields.io/badge/Adobe%20Illustrator-CC%202019%E2%80%932027%2B-FF7C00?style=flat-square" />
  <img alt="Platform" src="https://img.shields.io/badge/Plateformes-Windows%20.exe%20%7C%20macOS%20.dmg-181820?style=flat-square" />
  <img alt="100% Vector" src="https://img.shields.io/badge/Sortie-100%25%20Vectoriel%20CMJN%20%2F%20RVB%20%2F%20Spot-F24405?style=flat-square" />
  <img alt="Symbologies" src="https://img.shields.io/badge/Symbologies-111%20Codes%201D%20%26%202D-22C55E?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/Licence-MIT-blue?style=flat-square" />
</p>

---

## Aperçu de l'interface adaptative & Fenêtre « À propos »

Phoenix Code s'adapte automatiquement à tous les écrans et dispositions d'Adobe Illustrator :
- **Panneau ancré ultra-étroit (`280–355 px`)** : interface compacte sans débordement horizontal.
- **Panneau standard (`356–759 px`)** : colonne verticale fluide avec barre d'actions fixe en bas.
- **Mode Studio Large / Double Écran / 4K (`≥ 760 px`)** : mise en page **2 colonnes** avec grand aperçu vectoriel interactif (zoom `50–250%`), **indicateur de contraste ISO/WCAG en direct**, télémétrie prépresse et actions à gauche, réglages complets à droite.
- **Fenêtre « À propos » (`ⓘ`)** : carte développeur (**AMRANI Hani**), diagnostics temps réel (Illustrator, fenêtre, moteur), raccourcis clavier et accès direct aux Releases.

<p align="center">
  <img src="docs/screenshots/ui-wide-studio.png" alt="Phoenix Code v1.2 — Mode Studio Large Adaptatif" width="88%" />
</p>

<p align="center">
  <img src="docs/screenshots/ui-about-modal.png" alt="Phoenix Code v1.2 — Fenêtre À propos" width="44%" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/ui-docked-panel.png" alt="Phoenix Code v1.2 — Panneau Ancré" width="42%" />
</p>

<p align="center">
  <img src="docs/screenshots/vector-samples.png" alt="Exemples 100% Vectoriels" width="76%" />
</p>

---

## Fonctionnalités clés

### 100% Vectoriel Natif & Prépresse Pro dans Adobe Illustrator
- **Tracés vectoriels purs** : chaque barre 1D est un rectangle fermé rempli (`PathItem`, zéro contour fragile) ; les codes 2D utilisent des **tracés transparents (`CompoundPathItem`)** et courbes de Bézier exactes (trous des anneaux QR, cibles MaxiCode, masque d'écrêtage Swiss QR).
- **Texte vectorisé ou modifiable** : **Tracés vectorisés (Outlines OCR-B / OCR-A)** par défaut (zéro problème de police en imprimerie) ou **Texte modifiable (`PointText`)**, avec position Y (`Dessous`/`Dessus`/`Centré`), décalage, approche, texte alternatif et **couleur texte indépendante**.
- **Colorimétrie Imprimerie** : **100% Noir pur (`K=100` CMJN)** par défaut, CMJN personnalisé, RVB/Hex, **Ton Direct (Spot / Pantone)** créé automatiquement dans le nuancier Illustrator, et **Repérage (`Registration`)**.
- **Outils Prépresse & Qualité Scan** :
  - **Indicateur de contraste ISO/WCAG en temps réel** (`✓ Contraste 21.0:1 • ISO`) + **Inversion des couleurs en 1 clic (`⇄ Inverser`)**.
  - **Surimpression du noir (`fillOverprint`)** activable en 1 clic pour éviter les filets blancs au repérage offset/flexo.
  - **Réduction de largeur de barre — BWR (`inkspread`)** pour compenser l'engraissement d'encre.
  - **10 Préréglages Packaging & GS1 intégrés + Préréglages personnalisés sauvegardés** (`+ Enregistrer`), facteur d'échelle `25–400%`, cadre vectoriel, **Adapter à la sélection**, calque dédié `Phoenix Code` et fusion `CompoundPathItem`.

### 111 Symbologies Universelles (100% Hors-Ligne)
- **QR & 2D (25)** : QR Code (+ Studio Designer), Micro QR, rMQR, Swiss QR, GS1 QR, GS1 Digital Link QR, Data Matrix (carré, rectangulaire, DMRE, GS1), PDF417, Compact PDF417, MicroPDF417, Aztec Code (Standard, Compact, Runes), MaxiCode (UPS), DotCode, GS1 DotCode, Han Xin, Code One, Ultracode, D3 AQR.
- **Commerce & Édition (11)** : EAN-13, EAN-8, UPC-A, UPC-E, ISBN, ISSN, ISMN, EAN-14, EAN-5, EAN-2, Marks & Spencer.
- **Logistique & Industrie 1D (30)** : Code 128, GS1-128, SSCC-18, Code 39/93 (+ Extended), ITF, ITF-14, Codabar, Code 11, Code 25 / Industrial / IATA / Matrix / COOP / Datalogic 2 of 5, MSI Plessey, Plessey UK, Telepen, PosiCode, Codablock F, Code 16K, Code 49, Channel Code, BC412.
- **GS1 DataBar & Composites (21)** : DataBar Omnidirectional, Stacked, Truncated, Limited, Expanded, Coupon & tous les Composites GS1.
- **Pharmacie & Santé (13)** : Pharmacode (1 & 2 pistes), Code 32, PZN, HIBC (Code 39, Code 128, Data Matrix, PDF417, QR, Aztec, Codablock F).
- **Postal (11)** : USPS Intelligent Mail, POSTNET, PLANET, Royal Mail 4-State & Mailmark 2D, Australia Post, PostNL KIX, Japan Post, Deutsche Post Identcode & Leitcode, Flattermarken.

### Studio QR Designer, Lot CSV & Raccourcis Clavier
- **11 Assistants de Contenu QR** : URL, Texte, Wi-Fi, vCard 3.0, E-mail, Téléphone, SMS, WhatsApp, GPS, **Événement Calendrier (`vEvent`)** et **Paiement SEPA (`EPC QR`)**.
- **Styles vectoriels sur mesure** : 5 formes de modules (`Carré`, `Arrondi`, `Points`, `Losange`, `Barres Phénix`), 4 styles de repères (`Carré`, `Arrondi`, `Cercle`, `Aile Phénix`), couleur d'accent dédiée, et **Logo Phénix Code-Barres vectoriel** au centre (correction `H 30%` automatique).
- **Lot / Série + Import CSV** : grille vectorielle jusqu'à 100 codes avec aperçu visuel instantané.
- **Raccourcis clavier** : `Ctrl/⌘ + ↵` Insérer • `Ctrl/⌘ + S` Export SVG • `Ctrl/⌘ + ⇧ + C` Copier SVG • `Ctrl/⌘ + K` Rechercher • `Échap` Fermer modale.
- **Interface bilingue FR / EN**, densité (**Auto / Compact / Confort**), historique (15 derniers codes) et préférences sauvegardées automatiquement.

---

## Téléchargement & Installation

Rendez-vous sur la page **[Releases](../../releases/latest)** et téléchargez l'installateur correspondant à votre système :

### Windows (10 / 11) — Installateur `.exe`
1. Fermez Adobe Illustrator.
2. Téléchargez et lancez **`Phoenix_Code_Setup_Win_v1.2.0.exe`**.
3. Suivez l'assistant d'installation (active automatiquement Adobe CEP `CSXS 8–16`, installe l'extension, les logos vectoriels et le désinstalleur Windows).
4. Relancez Adobe Illustrator → **`Fenêtre > Extensions (héritées) > Phoenix Code — Codes-Barres & QR`**.

### macOS (Apple Silicon M1–M4 & Intel) — `.dmg` ou `.zip`
1. Quittez complètement Adobe Illustrator (`Cmd + Q`).
2. Téléchargez **`Phoenix_Code_Setup_Mac_v1.2.0.dmg`** *(ou `Phoenix_Code_Setup_Mac_v1.2.0.zip`)*.
3. Ouvrez-le puis double-cliquez sur **`Installer Phoenix Code.app`** *(clic droit → Ouvrir si Gatekeeper demande confirmation)* ou sur **`Installer Phoenix Code.command`**.
4. Relancez Adobe Illustrator → **`Fenêtre > Extensions (héritées) > Phoenix Code — Codes-Barres & QR`**.

---

## Développement & Tests

```bash
npm install
npm test                         # Vérifie les 111 symbologies, QR Designer, presets, ES3 & DOM Illustrator
npm run build:releases           # Compile Phoenix_Code_Setup_Win.exe, Mac ZIP, ZXP & Logos
```

---

## Développeur / Auteur

**AMRANI Hani** — [@Karonxcx](https://github.com/Karonxcx)

Membre de la suite **Phoenix** pour créatifs & production graphique (aux côtés de [Phoenix Prepress](https://github.com/Karonxcx/phoenix-prepress) et [Phoenix Vision](https://github.com/Karonxcx/PhoenixVision)).

## Licence

Distribué sous licence **MIT** — © 2026 **AMRANI Hani** — voir [LICENSE](LICENSE).

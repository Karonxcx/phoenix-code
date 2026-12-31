#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION="1.1.0"
BUILD_TMP="${ROOT_DIR}/.build-release"
DIST_DIR="${ROOT_DIR}/dist"

rm -rf "${BUILD_TMP}" "${DIST_DIR}"
mkdir -p "${BUILD_TMP}" "${DIST_DIR}"

echo "=== 1/5 — Génération des icônes macOS (.icns) & Windows (.ico) ==="
python3 "${ROOT_DIR}/scripts/build-icons.py"

# =============================================================================
# 2/5 — PACKAGE MACOS DEDIE (Apple Silicon & Intel + .app + .command)
# =============================================================================
echo "=== 2/5 — Construction du package macOS (v${VERSION}) ==="
MAC_STAGE="${BUILD_TMP}/Phoenix_Code_Mac_v${VERSION}"
APP_DIR="${MAC_STAGE}/Installer Phoenix Code.app"
mkdir -p "${MAC_STAGE}" "${APP_DIR}/Contents/MacOS" "${APP_DIR}/Contents/Resources"

cp -R "${ROOT_DIR}/com.phoenixcode.barcode" "${MAC_STAGE}/com.phoenixcode.barcode"
cp -R "${ROOT_DIR}/assets" "${MAC_STAGE}/assets"
cp "${ROOT_DIR}/README.md" "${MAC_STAGE}/README.md"
cp "${ROOT_DIR}/assets/PhoenixCode.icns" "${APP_DIR}/Contents/Resources/AppIcon.icns"

# Info.plist for native macOS Installer .app bundle
cat > "${APP_DIR}/Contents/Info.plist" << 'PLISTEOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>fr</string>
  <key>CFBundleExecutable</key>
  <string>install</string>
  <key>CFBundleIconFile</key>
  <string>AppIcon</string>
  <key>CFBundleIdentifier</key>
  <string>com.phoenixcode.installer.mac</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>Installer Phoenix Code</string>
  <key>CFBundleDisplayName</key>
  <string>Installer Phoenix Code</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.1.0</string>
  <key>CFBundleVersion</key>
  <string>1.1.0</string>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
PLISTEOF

# Executable launcher inside Installer Phoenix Code.app
cat > "${APP_DIR}/Contents/MacOS/install" << 'MACEOF'
#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
EXT_SRC="${APP_ROOT}/com.phoenixcode.barcode"
EXT_DEST="${HOME}/Library/Application Support/Adobe/CEP/extensions/com.phoenixcode.barcode"

if [ ! -d "${EXT_SRC}" ]; then
  osascript -e 'display dialog "Dossier com.phoenixcode.barcode introuvable à côté de l'\''installateur. Décompressez tout le dossier ZIP avant de lancer l'\''installation." buttons {"OK"} default button 1 with icon stop with title "Phoenix Code — Erreur"'
  exit 1
fi

for ver in 9 10 11 12 13 14 15; do
  defaults write "com.adobe.CSXS.${ver}" PlayerDebugMode 1
done
killall cfprefsd >/dev/null 2>&1 || true

mkdir -p "$(dirname "${EXT_DEST}")"
rm -rf "${EXT_DEST}"
cp -R "${EXT_SRC}" "${EXT_DEST}"
xattr -dr com.apple.quarantine "${EXT_DEST}" >/dev/null 2>&1 || true

osascript -e 'display dialog "Phoenix Code v1.1.0 a été installé avec succès pour Adobe Illustrator (macOS) !\n\nRedémarrez Adobe Illustrator puis ouvrez :\nFenêtre > Extensions > Phoenix Code — Codes-Barres & QR" buttons {"Terminer"} default button 1 with icon note with title "Phoenix Code — Installation réussie"'
MACEOF
chmod +x "${APP_DIR}/Contents/MacOS/install"

# Double-clickable .command installer (Finder-friendly)
cat > "${MAC_STAGE}/Installer Phoenix Code.command" << 'CMDEOF'
#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
EXT_SRC="${SCRIPT_DIR}/com.phoenixcode.barcode"
EXT_DEST="${HOME}/Library/Application Support/Adobe/CEP/extensions/com.phoenixcode.barcode"

echo "============================================================"
echo "  PHOENIX CODE v1.1.0 — Installateur Adobe Illustrator (Mac)"
echo "  Compatible macOS Apple Silicon (M1–M4) & Intel"
echo "============================================================"
echo ""

if [ ! -d "${EXT_SRC}" ]; then
  echo "[ERREUR] Dossier com.phoenixcode.barcode introuvable."
  read -r -p "Appuyez sur Entrée pour fermer..."
  exit 1
fi

echo "1/3 — Activation du mode extension Adobe CEP (CSXS 9 à 15)..."
for ver in 9 10 11 12 13 14 15; do
  defaults write "com.adobe.CSXS.${ver}" PlayerDebugMode 1
done
killall cfprefsd >/dev/null 2>&1 || true

echo "2/3 — Copie de l'extension dans :"
echo "      ${EXT_DEST}"
mkdir -p "$(dirname "${EXT_DEST}")"
rm -rf "${EXT_DEST}"
cp -R "${EXT_SRC}" "${EXT_DEST}"
xattr -dr com.apple.quarantine "${EXT_DEST}" >/dev/null 2>&1 || true

echo "3/3 — Installation terminée avec succès !"
echo ""
echo "Redémarrez Adobe Illustrator puis ouvrez :"
echo "  Fenêtre > Extensions > Phoenix Code — Codes-Barres & QR"
echo "============================================================"
osascript -e 'display notification "Redémarrez Adobe Illustrator puis ouvrez Fenêtre > Extensions > Phoenix Code." with title "Phoenix Code v1.1.0 installé !"' >/dev/null 2>&1 || true
read -r -p "Appuyez sur Entrée pour fermer..."
CMDEOF
chmod +x "${MAC_STAGE}/Installer Phoenix Code.command"

# Double-clickable .command uninstaller
cat > "${MAC_STAGE}/Desinstaller Phoenix Code.command" << 'UNMACEOF'
#!/usr/bin/env bash
set -euo pipefail
EXT_DEST="${HOME}/Library/Application Support/Adobe/CEP/extensions/com.phoenixcode.barcode"
rm -rf "${EXT_DEST}"
echo "Phoenix Code a été désinstallé d'Adobe Illustrator."
osascript -e 'display notification "Phoenix Code a été retiré d'\''Adobe Illustrator." with title "Phoenix Code désinstallé"' >/dev/null 2>&1 || true
read -r -p "Appuyez sur Entrée pour fermer..."
UNMACEOF
chmod +x "${MAC_STAGE}/Desinstaller Phoenix Code.command"

cat > "${MAC_STAGE}/LISEZMOI-MAC.txt" << 'MACREADME'
================================================================
  PHOENIX CODE v1.1.0 — Edition macOS (Apple Silicon & Intel)
  Extension 100% Vectorielle pour Adobe Illustrator CC 2019–2027+
================================================================

INSTALLATION EN 1 CLIC (2 méthodes au choix) :

Méthode A (recommandée) :
  1. Fermez Adobe Illustrator.
  2. Double-cliquez sur « Installer Phoenix Code.app »
     (Si macOS affiche un avertissement Gatekeeper : clic droit > Ouvrir).
  3. Relancez Adobe Illustrator puis ouvrez :
     Fenêtre > Extensions > Phoenix Code — Codes-Barres & QR

Méthode B (via Terminal / Finder) :
  1. Double-cliquez sur « Installer Phoenix Code.command »
     (ou clic droit > Ouvrir).

Note : Le dossier « assets/ » contient également les logos vectoriels
SVG & ICNS de Phoenix Code prêts à l'emploi.
MACREADME

(cd "${BUILD_TMP}" && zip -rq "${DIST_DIR}/Phoenix_Code_Setup_Mac_v${VERSION}.zip" "Phoenix_Code_Mac_v${VERSION}")

# =============================================================================
# 3/5 — INSTALLATEUR WINDOWS NATIF (.exe via NSIS)
# =============================================================================
echo "=== 3/5 — Compilation de l'installateur Windows .exe (v${VERSION}) ==="
if command -v makensis >/dev/null 2>&1; then
  makensis -V2 "${ROOT_DIR}/installer/windows/phoenix-code.nsi"
else
  echo "[ERREUR] makensis (NSIS) est requis pour compiler Phoenix_Code_Setup_Win_v${VERSION}.exe"
  exit 1
fi

# =============================================================================
# 4/5 — ARCHIVE ZXP & PACK LOGOS VECTORIELS
# =============================================================================
echo "=== 4/5 — Construction du ZXP & Pack Logos Vectoriels ==="
ZXP_STAGE="${BUILD_TMP}/zxp"
mkdir -p "${ZXP_STAGE}"
cp -R "${ROOT_DIR}/com.phoenixcode.barcode/." "${ZXP_STAGE}/"
rm -f "${ZXP_STAGE}/.debug"
(cd "${ZXP_STAGE}" && zip -rq "${DIST_DIR}/Phoenix_Code_v${VERSION}.zxp" .)

(cd "${ROOT_DIR}" && zip -rq "${DIST_DIR}/Phoenix_Code_Vector_Logos_v${VERSION}.zip" assets)

echo "=== 5/5 — Nettoyage et récapitulatif ==="
rm -rf "${BUILD_TMP}"
ls -lh "${DIST_DIR}"

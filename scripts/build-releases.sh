#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION="1.2.2"
BUILD_TMP="${ROOT_DIR}/.build-release"
DIST_DIR="${ROOT_DIR}/dist"

rm -rf "${BUILD_TMP}" "${DIST_DIR}"
mkdir -p "${BUILD_TMP}" "${DIST_DIR}"

echo "=== 1/5 — Génération des icônes macOS (.icns) & Windows (.ico / BMP) ==="
python3 "${ROOT_DIR}/scripts/build-icons.py"

# =============================================================================
# 2/5 — PACKAGE MACOS DEDIE (Apple Silicon M1–M4 & Intel + .app + .command)
# =============================================================================
echo "=== 2/5 — Construction du package macOS (v${VERSION}) ==="
MAC_STAGE="${BUILD_TMP}/Phoenix_Code_Mac_v${VERSION}"
APP_DIR="${MAC_STAGE}/Installer Phoenix Code.app"
mkdir -p "${MAC_STAGE}" "${APP_DIR}/Contents/MacOS" "${APP_DIR}/Contents/Resources"

cp -R "${ROOT_DIR}/com.phoenixcode.barcode" "${MAC_STAGE}/com.phoenixcode.barcode"
cp -R "${ROOT_DIR}/assets" "${MAC_STAGE}/assets"
cp "${ROOT_DIR}/README.md" "${MAC_STAGE}/README.md"
cp "${ROOT_DIR}/assets/PhoenixCode.icns" "${APP_DIR}/Contents/Resources/AppIcon.icns"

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
  <string>com.amranihani.phoenixcode.installer.mac</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>Installer Phoenix Code</string>
  <key>CFBundleDisplayName</key>
  <string>Installer Phoenix Code</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.2.2</string>
  <key>CFBundleVersion</key>
  <string>1.2.2</string>
  <key>NSHumanReadableCopyright</key>
  <string>© 2026 AMRANI Hani (@Karonxcx)</string>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
PLISTEOF

cat > "${APP_DIR}/Contents/MacOS/install" << 'MACEOF'
#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
EXT_SRC="${APP_ROOT}/com.phoenixcode.barcode"
EXT_DEST="${HOME}/Library/Application Support/Adobe/CEP/extensions/com.phoenixcode.barcode"

if [ ! -d "${EXT_SRC}" ]; then
  osascript -e 'display dialog "Dossier com.phoenixcode.barcode introuvable à côté de l'\''installateur. Décompressez tout le dossier avant de lancer l'\''installation." buttons {"OK"} default button 1 with icon stop with title "Phoenix Code — Erreur"'
  exit 1
fi

for ver in 8 9 10 11 12 13 14 15 16; do
  defaults write "com.adobe.CSXS.${ver}" PlayerDebugMode -string "1"
done
killall cfprefsd >/dev/null 2>&1 || true

mkdir -p "$(dirname "${EXT_DEST}")"
rm -rf "${EXT_DEST}"
cp -R "${EXT_SRC}" "${EXT_DEST}"
xattr -dr com.apple.quarantine "${EXT_DEST}" >/dev/null 2>&1 || true

osascript -e 'display dialog "Phoenix Code v1.2.2 (par AMRANI Hani) a été installé avec succès pour Adobe Illustrator (macOS) !\n\nQuittez complètement Adobe Illustrator (Cmd+Q), relancez-le puis ouvrez :\nFenêtre > Extensions (héritées) > Phoenix Code — Codes-Barres & QR" buttons {"Terminer"} default button 1 with icon note with title "Phoenix Code v1.2.2 — Installation réussie"'
MACEOF
chmod +x "${APP_DIR}/Contents/MacOS/install"

cat > "${MAC_STAGE}/Installer Phoenix Code.command" << 'CMDEOF'
#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
EXT_SRC="${SCRIPT_DIR}/com.phoenixcode.barcode"
EXT_DEST="${HOME}/Library/Application Support/Adobe/CEP/extensions/com.phoenixcode.barcode"

echo "============================================================"
echo "  PHOENIX CODE v1.2.2 — Installateur Adobe Illustrator (Mac)"
echo "  Développé par AMRANI Hani (@Karonxcx)"
echo "  Compatible macOS Apple Silicon (M1–M4) & Intel"
echo "============================================================"
echo ""

if [ ! -d "${EXT_SRC}" ]; then
  echo "[ERREUR] Dossier com.phoenixcode.barcode introuvable."
  read -r -p "Appuyez sur Entrée pour fermer..."
  exit 1
fi

echo "1/3 — Activation du mode extension Adobe CEP (CSXS 8 à 16)..."
for ver in 8 9 10 11 12 13 14 15 16; do
  defaults write "com.adobe.CSXS.${ver}" PlayerDebugMode -string "1"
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
echo "Quittez complètement Adobe Illustrator (Cmd+Q), relancez-le puis ouvrez :"
echo "  Fenêtre > Extensions (héritées) > Phoenix Code — Codes-Barres & QR"
echo "============================================================"
osascript -e 'display notification "Redémarrez Adobe Illustrator puis ouvrez Fenêtre > Extensions (héritées) > Phoenix Code." with title "Phoenix Code v1.2.2 installé !"' >/dev/null 2>&1 || true
read -r -p "Appuyez sur Entrée pour fermer..."
CMDEOF
chmod +x "${MAC_STAGE}/Installer Phoenix Code.command"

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
  PHOENIX CODE v1.2.2 — Edition macOS (Apple Silicon & Intel)
  Développé par AMRANI Hani (@Karonxcx)
  Extension 100% Vectorielle pour Adobe Illustrator CC 2019–2027+
================================================================

INSTALLATION EN 1 CLIC (2 méthodes au choix) :

Méthode A (recommandée) :
  1. Quittez complètement Adobe Illustrator (Cmd + Q).
  2. Double-cliquez sur « Installer Phoenix Code.app »
     (Si macOS affiche un avertissement Gatekeeper : clic droit > Ouvrir).
  3. Relancez Adobe Illustrator puis ouvrez :
     Fenêtre > Extensions (héritées) > Phoenix Code — Codes-Barres & QR

Méthode B (via Terminal / Finder) :
  1. Faites un clic droit > Ouvrir sur « Installer Phoenix Code.command ».

Note : Le dossier « assets/ » contient les logos vectoriels SVG & ICNS.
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

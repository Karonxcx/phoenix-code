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

(cd "${BUILD_TMP}" && zip -rq "${DIST_DIR}/Phoenix_Code_Mac_v${VERSION}.zip" "Phoenix_Code_Mac_v${VERSION}")

# =============================================================================
# 3/5 — PACKAGE WINDOWS DEDIE (.bat + PowerShell GUI + uninstall)
# =============================================================================
echo "=== 3/5 — Construction du package Windows (v${VERSION}) ==="
WIN_STAGE="${BUILD_TMP}/Phoenix_Code_Windows_v${VERSION}"
mkdir -p "${WIN_STAGE}"
cp -R "${ROOT_DIR}/com.phoenixcode.barcode" "${WIN_STAGE}/com.phoenixcode.barcode"
cp -R "${ROOT_DIR}/assets" "${WIN_STAGE}/assets"
cp "${ROOT_DIR}/README.md" "${WIN_STAGE}/README.md"

cat > "${WIN_STAGE}/Installer-Phoenix-Code.bat" << 'WINBAT'
@echo off
chcp 65001 >nul
echo ============================================================
echo   PHOENIX CODE v1.1.0 - Installateur Adobe Illustrator (Win)
echo ============================================================
echo.

set "EXT_SRC=%~dp0com.phoenixcode.barcode"
set "EXT_DEST=%APPDATA%\Adobe\CEP\extensions\com.phoenixcode.barcode"

if not exist "%EXT_SRC%\CSXS\manifest.xml" (
    echo [ERREUR] Dossier com.phoenixcode.barcode introuvable.
    echo Decompressez l'archive ZIP complete avant de lancer l'installateur.
    pause
    exit /b 1
)

echo 1/3 - Activation du mode extension Adobe CEP (CSXS 9 a 15)...
for %%V in (9 10 11 12 13 14 15) do (
    reg add "HKCU\Software\Adobe\CSXS.%%V" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul 2>&1
)

echo 2/3 - Copie de l'extension dans :
echo       %EXT_DEST%
if not exist "%APPDATA%\Adobe\CEP\extensions" mkdir "%APPDATA%\Adobe\CEP\extensions"
if exist "%EXT_DEST%" rmdir /s /q "%EXT_DEST%"
xcopy "%EXT_SRC%" "%EXT_DEST%" /E /I /Y /Q >nul

echo 3/3 - Installation terminee avec succes !
echo.
echo Redemarrez Adobe Illustrator puis ouvrez :
echo   Fenetre ^> Extensions ^> Phoenix Code - Codes-Barres ^& QR
echo ============================================================
pause
WINBAT

cat > "${WIN_STAGE}/Installer-Phoenix-Code-GUI.ps1" << 'WINPS1'
Add-Type -AssemblyName System.Windows.Forms
$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ExtSrc = Join-Path $ScriptDir 'com.phoenixcode.barcode'
$ExtDest = Join-Path $env:APPDATA 'Adobe\CEP\extensions\com.phoenixcode.barcode'

if (-not (Test-Path (Join-Path $ExtSrc 'CSXS\manifest.xml'))) {
    [System.Windows.Forms.MessageBox]::Show("Dossier com.phoenixcode.barcode introuvable. Décompressez tout le ZIP avant d'installer.", "Phoenix Code — Erreur", 'OK', 'Error') | Out-Null
    exit 1
}

9..15 | ForEach-Object {
    $key = "HKCU:\Software\Adobe\CSXS.$_"
    if (-not (Test-Path $key)) { New-Item -Path $key -Force | Out-Null }
    Set-ItemProperty -Path $key -Name 'PlayerDebugMode' -Value '1' -Type String
}

$Parent = Split-Path -Parent $ExtDest
if (-not (Test-Path $Parent)) { New-Item -ItemType Directory -Path $Parent -Force | Out-Null }
if (Test-Path $ExtDest) { Remove-Item -Path $ExtDest -Recurse -Force }
Copy-Item -Path $ExtSrc -Destination $ExtDest -Recurse -Force

[System.Windows.Forms.MessageBox]::Show("Phoenix Code v1.1.0 a été installé avec succès !`n`nRedémarrez Adobe Illustrator puis ouvrez :`nFenêtre > Extensions > Phoenix Code — Codes-Barres & QR", "Phoenix Code — Installation réussie", 'OK', 'Information') | Out-Null
WINPS1

cat > "${WIN_STAGE}/Desinstaller-Phoenix-Code.bat" << 'WINUN'
@echo off
chcp 65001 >nul
set "EXT_DEST=%APPDATA%\Adobe\CEP\extensions\com.phoenixcode.barcode"
if exist "%EXT_DEST%" rmdir /s /q "%EXT_DEST%"
echo Phoenix Code a ete desinstalle d'Adobe Illustrator (Windows).
pause
WINUN

cat > "${WIN_STAGE}/LISEZMOI-WINDOWS.txt" << 'WINREADME'
================================================================
  PHOENIX CODE v1.1.0 — Edition Windows (10 / 11)
  Extension 100% Vectorielle pour Adobe Illustrator CC 2019–2027+
================================================================

INSTALLATION EN 1 CLIC :
  1. Fermez Adobe Illustrator et décompressez tout le dossier ZIP.
  2. Double-cliquez sur « Installer-Phoenix-Code.bat »
     (ou clic droit > Exécuter avec PowerShell sur « Installer-Phoenix-Code-GUI.ps1 »).
  3. Relancez Adobe Illustrator puis ouvrez :
     Fenêtre > Extensions > Phoenix Code — Codes-Barres & QR
WINREADME

(cd "${BUILD_TMP}" && zip -rq "${DIST_DIR}/Phoenix_Code_Windows_v${VERSION}.zip" "Phoenix_Code_Windows_v${VERSION}")

# =============================================================================
# 4/5 — PACKAGE UNIVERSEL (Mac + Windows) & ZXP & PACK LOGOS VECTORIELS
# =============================================================================
echo "=== 4/5 — Construction du package Universel, ZXP & Pack Logos ==="
(cd "${ROOT_DIR}" && zip -rq "${DIST_DIR}/Phoenix_Code_Universal_v${VERSION}.zip" com.phoenixcode.barcode assets scripts/install-macos.sh scripts/install-windows.bat scripts/uninstall-macos.sh scripts/uninstall-windows.bat README.md)

# ZXP archive (valid CEP bundle zip structure without .debug)
ZXP_STAGE="${BUILD_TMP}/zxp"
mkdir -p "${ZXP_STAGE}"
cp -R "${ROOT_DIR}/com.phoenixcode.barcode/." "${ZXP_STAGE}/"
rm -f "${ZXP_STAGE}/.debug"
(cd "${ZXP_STAGE}" && zip -rq "${DIST_DIR}/Phoenix_Code_v${VERSION}.zxp" .)

# Vector Logos Pack
(cd "${ROOT_DIR}" && zip -rq "${DIST_DIR}/Phoenix_Code_Vector_Logos_v${VERSION}.zip" assets)

echo "=== 5/5 — Nettoyage et récapitulatif ==="
rm -rf "${BUILD_TMP}"
ls -lh "${DIST_DIR}"

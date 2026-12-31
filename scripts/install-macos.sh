#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXT_SRC="${SCRIPT_DIR}/../com.phoenixcode.barcode"
EXT_DEST="${HOME}/Library/Application Support/Adobe/CEP/extensions/com.phoenixcode.barcode"

echo "========================================================"
echo "  PHOENIX CODE v1.2.2 — Installateur Illustrator (macOS)"
echo "  Développé par AMRANI Hani (@Karonxcx)"
echo "========================================================"

if [ ! -d "${EXT_SRC}" ]; then
  echo "Erreur : dossier d'extension introuvable : ${EXT_SRC}"
  exit 1
fi

echo "1/3 — Activation du mode extension CEP (CSXS 8 à 16)..."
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

echo "3/3 — Terminé !"
echo ""
echo "Quittez et relancez Adobe Illustrator puis ouvrez :"
echo "  Fenêtre > Extensions (héritées) > Phoenix Code — Codes-Barres & QR"
echo "========================================================"

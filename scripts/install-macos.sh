#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXT_SRC="${SCRIPT_DIR}/../com.phoenixcode.barcode"
EXT_DEST="${HOME}/Library/Application Support/Adobe/CEP/extensions/com.phoenixcode.barcode"

echo "========================================================"
echo "  PHOENIX CODE — Installateur Adobe Illustrator (macOS)"
echo "========================================================"

if [ ! -d "${EXT_SRC}" ]; then
  echo "Erreur : dossier d'extension introuvable : ${EXT_SRC}"
  exit 1
fi

echo "1/3 — Activation du mode extension CEP (CSXS 9 à 15)..."
for ver in 9 10 11 12 13 14 15; do
  defaults write "com.adobe.CSXS.${ver}" PlayerDebugMode 1
done
killall cfprefsd >/dev/null 2>&1 || true

echo "2/3 — Copie de l'extension dans :"
echo "      ${EXT_DEST}"
mkdir -p "$(dirname "${EXT_DEST}")"
rm -rf "${EXT_DEST}"
cp -R "${EXT_SRC}" "${EXT_DEST}"

echo "3/3 — Terminé !"
echo ""
echo "Redémarrez Adobe Illustrator puis ouvrez :"
echo "  Fenêtre > Extensions > Phoenix Code — Codes-Barres & QR"
echo "========================================================"

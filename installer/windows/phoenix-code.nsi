; ============================================================================
; Phoenix Code v1.1.0 — Windows Setup Installer (NSIS Modern UI 2, Unicode)
; Installs Phoenix Code CEP Extension into Adobe Illustrator CC 2019–2027+
; ============================================================================

Unicode True
SetCompressor /SOLID lzma

!include "MUI2.nsh"

!define APP_NAME        "Phoenix Code"
!define APP_VERSION     "1.1.0"
!define APP_PUBLISHER   "Phoenix Code Studio"
!define APP_URL         "https://github.com/Karonxcx/phoenix-code"
!define EXT_ID          "com.phoenixcode.barcode"
!define UNINST_REG_KEY  "Software\Microsoft\Windows\CurrentVersion\Uninstall\PhoenixCodeIllustrator"

Name "${APP_NAME} ${APP_VERSION} — Adobe Illustrator"
OutFile "..\..\dist\Phoenix_Code_Setup_Win_v${APP_VERSION}.exe"
InstallDir "$APPDATA\Adobe\CEP\extensions\${EXT_ID}"
RequestExecutionLevel user
BrandingText "Phoenix Code v${APP_VERSION} — 100% Vector Barcode & QR Studio"

; --- Branding Icons & Bitmaps ---
!define MUI_ICON "..\..\assets\PhoenixCode.ico"
!define MUI_UNICON "..\..\assets\PhoenixCode.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "..\..\assets\installer-sidebar.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "..\..\assets\installer-sidebar.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_BITMAP "..\..\assets\installer-header.bmp"
!define MUI_HEADERIMAGE_RIGHT
!define MUI_ABORTWARNING

; --- Welcome Page Text ---
!define MUI_WELCOMEPAGE_TITLE "Bienvenue dans Phoenix Code v${APP_VERSION}"
!define MUI_WELCOMEPAGE_TEXT "Cet assistant va installer l'extension 100% vectorielle Phoenix Code pour Adobe Illustrator (CC 2019 à 2027+).$\r$\n$\r$\n• 111 types de codes-barres 1D/2D & QR Codes Designer$\r$\n• Sortie vectorielle native (CMJN K=100%, Spot, Surimpression)$\r$\n• Interface adaptative multi-écrans & Logo Phénix vectoriel$\r$\n$\r$\nFermez Adobe Illustrator avant de continuer, puis cliquez sur Suivant."

; --- Finish Page Text ---
!define MUI_FINISHPAGE_TITLE "Phoenix Code v${APP_VERSION} est installé !"
!define MUI_FINISHPAGE_TEXT "L'extension a été installée avec succès et le mode CEP Adobe (CSXS 9 à 15) a été activé.$\r$\n$\r$\nPour lancer Phoenix Code :$\r$\n1. Ouvrez Adobe Illustrator$\r$\n2. Allez dans : Fenêtre > Extensions > Phoenix Code — Codes-Barres & QR"
!define MUI_FINISHPAGE_LINK "Voir la documentation sur GitHub"
!define MUI_FINISHPAGE_LINK_LOCATION "${APP_URL}"

; --- Installer Pages ---
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "..\..\LICENSE"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

; --- Uninstaller Pages ---
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

; --- Languages ---
!insertmacro MUI_LANGUAGE "French"
!insertmacro MUI_LANGUAGE "English"

; ============================================================================
; SECTIONS
; ============================================================================

Section "Extension Phoenix Code pour Adobe Illustrator (Requis)" SecCore
  SectionIn RO

  ; Clean any previous version cleanly
  RMDir /r "$INSTDIR"
  SetOutPath "$INSTDIR"

  ; Copy full Adobe Illustrator CEP extension folder
  File /r "..\..\com.phoenixcode.barcode\*.*"

  ; Enable Adobe CEP PlayerDebugMode for Illustrator CC 2019 through 2027+ (CSXS 9–15)
  WriteRegStr HKCU "Software\Adobe\CSXS.9"  "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.10" "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.11" "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.12" "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.13" "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.14" "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.15" "PlayerDebugMode" "1"

  ; Write Uninstaller & Windows Apps/Features registration
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "${UNINST_REG_KEY}" "DisplayName" "${APP_NAME} ${APP_VERSION} (Extension Adobe Illustrator)"
  WriteRegStr HKCU "${UNINST_REG_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINST_REG_KEY}" "Publisher" "${APP_PUBLISHER}"
  WriteRegStr HKCU "${UNINST_REG_KEY}" "URLInfoAbout" "${APP_URL}"
  WriteRegStr HKCU "${UNINST_REG_KEY}" "DisplayIcon" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "${UNINST_REG_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNINST_REG_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST_REG_KEY}" "NoRepair" 1
SectionEnd

Section "Pack Logos Phénix Code-Barres Vectoriels (SVG)" SecLogos
  SetOutPath "$DOCUMENTS\Phoenix Code Logos"
  File "..\..\assets\phoenix-code-logo-color.svg"
  File "..\..\assets\phoenix-code-logo-mono.svg"
  File "..\..\assets\phoenix-code-logo-badge.svg"
  File "..\..\assets\PhoenixCode.ico"
SectionEnd

Section "Raccourcis Menu Démarrer" SecShortcuts
  CreateDirectory "$SMPROGRAMS\Phoenix Code"
  CreateShortCut "$SMPROGRAMS\Phoenix Code\Aperçu Navigateur Phoenix Code.lnk" "$INSTDIR\client\index.html" "" "$INSTDIR\Uninstall.exe" 0
  CreateShortCut "$SMPROGRAMS\Phoenix Code\Logos Phénix Vectoriels.lnk" "$DOCUMENTS\Phoenix Code Logos"
  CreateShortCut "$SMPROGRAMS\Phoenix Code\Désinstaller Phoenix Code.lnk" "$INSTDIR\Uninstall.exe"
SectionEnd

; --- Component Descriptions ---
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecCore} "Installe l'extension Phoenix Code (111 codes-barres & QR Designer 100% vectoriels) dans Adobe Illustrator et active automatiquement Adobe CEP."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecLogos} "Copie les fichiers vectoriels originaux du logo Phénix Code-Barres (Couleur, Monochrome, Badge SVG) dans Documents\Phoenix Code Logos."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecShortcuts} "Ajoute les raccourcis dans le Menu Démarrer (Aperçu autonome, dossier Logos et Désinstalleur)."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

; ============================================================================
; UNINSTALLER
; ============================================================================

Section "Uninstall"
  RMDir /r "$INSTDIR"
  RMDir /r "$SMPROGRAMS\Phoenix Code"
  DeleteRegKey HKCU "${UNINST_REG_KEY}"
SectionEnd

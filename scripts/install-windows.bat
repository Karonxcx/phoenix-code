@echo off
chcp 65001 >nul
echo ========================================================
echo   PHOENIX CODE v1.2.2 - Installateur Illustrator (Win)
echo   Developpe par AMRANI Hani (@Karonxcx)
echo ========================================================
echo.

set "EXT_SRC=%~dp0..\com.phoenixcode.barcode"
set "EXT_DEST=%APPDATA%\Adobe\CEP\extensions\com.phoenixcode.barcode"

if not exist "%EXT_SRC%\CSXS\manifest.xml" (
    echo [ERREUR] Dossier d'extension introuvable : %EXT_SRC%
    pause
    exit /b 1
)

echo 1/3 - Activation du mode extension CEP (CSXS 8 a 16)...
for %%V in (8 9 10 11 12 13 14 15 16) do (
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
echo   Fenetre ^> Extensions (heritees) ^> Phoenix Code - Codes-Barres ^& QR
echo ========================================================
pause

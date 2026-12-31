@echo off
chcp 65001 >nul
set "EXT_DEST=%APPDATA%\Adobe\CEP\extensions\com.phoenixcode.barcode"
if exist "%EXT_DEST%" rmdir /s /q "%EXT_DEST%"
echo Phoenix Code a ete desinstalle d'Adobe Illustrator (Windows).
pause

@echo off
echo ========================================
echo Running Wallet Migration Script
echo ========================================
echo.

cd /d "%~dp0"
node server\scripts\migrate-add-wallets.js

echo.
echo ========================================
echo Migration Complete!
echo ========================================
pause


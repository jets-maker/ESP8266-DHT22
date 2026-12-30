@echo off
title Launcher SmartLab Proyek 1 RLP
echo ====================================================
echo   Menjalankan SmartLab Monitor (Backend + Frontend)
echo ====================================================
echo.

if not exist "%~dp0modular-system\node_modules" (
  echo [!] node_modules di modular-system belum ada. Menjalankan npm install...
  pushd "%~dp0modular-system"
  call npm install
  popd
)

if not exist "%~dp0ui-system\node_modules" (
  echo [!] node_modules di ui-system belum ada. Menjalankan npm install...
  pushd "%~dp0ui-system"
  call npm install
  popd
)

echo [1/2] Membuka Backend NestJS (port 3000)...
start "SmartLab Backend (NestJS)" cmd /k "cd /d "%~dp0modular-system" && npm run start:dev"

echo [2/2] Membuka Frontend React + Vite (port 5173)...
start "SmartLab Frontend (React)" cmd /k "cd /d "%~dp0ui-system" && npm run dev"

echo.
echo Selesai! Silakan buka di browser:
echo - Dashboard : http://localhost:5173
echo - Swagger   : http://localhost:3000/api/docs
echo.
pause

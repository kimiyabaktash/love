@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Infinite Love - local site

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Opening download page...
  start https://nodejs.org/
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing packages, please wait...
  call npm install
  if errorlevel 1 ( echo npm install failed. & pause & exit /b 1 )
)

echo Starting site at http://localhost:5173/love/ ...
start "" cmd /c "timeout /t 4 >nul & start http://localhost:5173/love/"
call npm run dev -- --port 5173 --strictPort
pause

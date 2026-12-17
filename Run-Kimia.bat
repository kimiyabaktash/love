@echo off
setlocal
set "APP=%~dp0rebuild\index.html"
if not exist "%APP%" goto missing
if not exist "%~dp0rebuild\offline.js" goto missing
for %%B in ("%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" "%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe") do (
  if exist "%%~B" (
    start "" "%%~B" --app="file:///%APP:\=/%"
    exit /b 0
  )
)
start "" "%APP%"
exit /b
:missing
echo Extract the entire ZIP into a new folder before starting Kimia.
pause
exit /b 1

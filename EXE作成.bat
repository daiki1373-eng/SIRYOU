@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul

for %%I in ("%~dp0EXE??.ps1") do set "SCRIPT_PATH=%%~fsI"
powershell -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_PATH%"
set EXIT_CODE=%ERRORLEVEL%

if not "%EXIT_CODE%"=="0" (
  echo.
  echo EXE build failed. Check the message above.
  pause
  exit /b %EXIT_CODE%
)

echo.
echo EXE build completed.
pause

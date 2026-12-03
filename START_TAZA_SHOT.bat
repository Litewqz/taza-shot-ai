@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 goto no_node
node -e "const [m,n]=process.versions.node.split('.').map(Number);process.exit(m>=26||m===24&&n>=12?0:1)"
if errorlevel 1 goto no_node
if exist "dist\index.html" goto start_local
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
call npm.cmd run build
if errorlevel 1 goto failed

:start_local
node server/launch.mjs
if errorlevel 1 goto failed
exit /b 0

:no_node
echo Install Node.js 24.12+ from the 24 branch or Node.js 26+.
:failed
echo TAZA SHOT AI could not start.
if not "%TAZA_NO_BROWSER%"=="1" pause
exit /b 1

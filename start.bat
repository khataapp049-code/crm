@echo off
title Nastro Blu Retail CRM Server
echo ===================================================
echo Starting Nastro Blu Retail CRM ^& POS Platform...
echo ===================================================

:: Terminate any previously running background node instances to prevent port conflicts or stale code
taskkill /F /IM node.exe >nul 2>&1
powershell -Command "Get-NetTCPConnection -LocalPort 3000, 3001 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }" >nul 2>&1

set "PATH=%APPDATA%\Antigravity\bin;%PATH%"

if exist "%APPDATA%\Antigravity\bin\agy-node.cmd" (
    echo Using Antigravity Node Runtime: %APPDATA%\Antigravity\bin\agy-node.cmd
    "%APPDATA%\Antigravity\bin\agy-node.cmd" backend\src\server.js
) else (
    echo Using System Node.js...
    node backend\src\server.js
)
pause

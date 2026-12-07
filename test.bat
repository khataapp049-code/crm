@echo off
title Nastro Blu CRM Test Runner
echo ===================================================
echo Running Nastro Blu Automated Test Suite...
echo ===================================================

set "PATH=%APPDATA%\Antigravity\bin;%PATH%"

if exist "%APPDATA%\Antigravity\bin\agy-node.cmd" (
    "%APPDATA%\Antigravity\bin\agy-node.cmd" --test backend\tests\auth.test.js backend\tests\customers.test.js backend\tests\pos.test.js backend\tests\orders.test.js backend\tests\inventory.test.js backend\tests\loyalty.test.js backend\tests\reports.test.js backend\tests\whatsapp_crm.test.js backend\tests\e2e_workflows.test.js
) else (
    node --test backend\tests\auth.test.js backend\tests\customers.test.js backend\tests\pos.test.js backend\tests\orders.test.js backend\tests\inventory.test.js backend\tests\loyalty.test.js backend\tests\reports.test.js backend\tests\whatsapp_crm.test.js backend\tests\e2e_workflows.test.js
)
pause

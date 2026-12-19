@echo off
setlocal
cd /d "%~dp0"
title Relay Telecom Risk Management
set "RELAY_MODE=demo"
set "PORT=3000"
set "DATABRICKS_APP_PORT="
if not exist "node_modules\.bin\ng.cmd" (
  call npm.cmd ci
  if errorlevel 1 goto failure
)
call npm.cmd run build
if errorlevel 1 goto failure
echo Open http://127.0.0.1:3000 when the server starts. Keep this window open.
call npm.cmd start
if not errorlevel 1 exit /b 0
:failure
pause

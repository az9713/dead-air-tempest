@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File ".\Relay.ps1" -Mode Play -Width 1600 -Height 900
if errorlevel 1 pause

@echo off
cd /d "%~dp0.."
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\Publish-Severny.ps1" %*
if errorlevel 1 echo Publishing failed. Check the message above.
pause

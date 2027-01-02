@echo off
cd /d "%~dp0.."
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\Publish-Severny.ps1" -DryRun
set "DRYRUN_EXIT=%ERRORLEVEL%"
pause
exit /b %DRYRUN_EXIT%

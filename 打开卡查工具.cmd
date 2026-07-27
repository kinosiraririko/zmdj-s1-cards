@echo off
cd /d "%~dp0"
start "" /min cmd.exe /c start-dev.cmd
timeout /t 3 /nobreak >nul
start "" http://localhost:4173/

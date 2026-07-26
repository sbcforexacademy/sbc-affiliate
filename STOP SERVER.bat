@echo off
title SBC Server — Band Ho Raha Hai
color 0C
cd /d "%~dp0"

echo.
echo  SBC Server band ho raha hai...
echo.

:: Kill node on port 3000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000 " ^| findstr "LISTENING" 2^>nul') do (
  taskkill /PID %%a /F >nul 2>&1
)

:: Kill SSH tunnel
taskkill /IM ssh.exe /F >nul 2>&1
taskkill /IM ngrok.exe /F >nul 2>&1

echo  Server band ho gaya.
echo.
timeout /t 2 /nobreak >nul

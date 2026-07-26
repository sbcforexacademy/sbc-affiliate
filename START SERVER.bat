@echo off
title SBC Affiliate Server — LIVE
color 0A
cd /d "%~dp0"

echo.
echo  Shuru ho raha hai...
echo.

:: Kill old processes
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000 " ^| findstr "LISTENING" 2^>nul') do (
  taskkill /PID %%a /F >nul 2>&1
)
taskkill /IM ngrok.exe /F >nul 2>&1
timeout /t 1 /nobreak >nul

:: Start Node server in background
start "" /B node server.js

:: Start Serveo tunnel in background (permanent URL)
start "" /B ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R "sbc-affiliate:80:localhost:3000" serveo.net

:: Wait for everything to start
timeout /t 5 /nobreak >nul

:: Open browser
start "" "http://localhost:3000"

color 0A
cls
echo.
echo  =====================================================
echo.
echo      SBC FOREX ACADEMY — Affiliate Server LIVE
echo.
echo  =====================================================
echo.
echo   PERMANENT PUBLIC LINK (Affiliates ke liye):
echo.
echo   https://sbc-affiliate.serveousercontent.com
echo.
echo   ADMIN PANEL:
echo   https://sbc-affiliate.serveousercontent.com/admin.html
echo   Password: SBC2026
echo.
echo   LOCAL (sirf is computer par):
echo   http://localhost:3000
echo.
echo  =====================================================
echo   Yeh window BAND karo = Server BAND ho jayega
echo  =====================================================
echo.

:: Keep alive — node in foreground
node server.js

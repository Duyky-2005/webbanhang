@echo off
chcp 65001 >nul
title OnlineShop - Frontend (React + Vite, port 3000)
cd /d "%~dp0"

echo ==================================================
echo   ONLINESHOP - FRONTEND (React + Vite)
echo   Website chay tai: http://localhost:3000
echo ==================================================
echo.

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [LOI] Khong tim thay npm. Hay cai dat Node.js 18+ roi mo lai terminal.
    pause
    exit /b 1
)

if not exist node_modules (
    echo Lan dau chay: dang cai dat thu vien (npm install)...
    call npm install
    echo.
)

echo Dang khoi dong frontend tai http://localhost:3000 ...
call npm run dev

pause

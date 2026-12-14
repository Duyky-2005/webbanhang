@echo off
chcp 65001 >nul
title OnlineShop - Backend (Spring Boot, port 8080)
cd /d "%~dp0backend"

echo ==================================================
echo   ONLINESHOP - BACKEND (Spring Boot + H2)
echo   Khong can cai MySQL - du lieu luu tai file H2
echo   KHONG DUONG cua so nay khi dang su dung web!
echo ==================================================
echo.

where mvn >nul 2>nul
if %errorlevel% neq 0 (
    echo [LOI] Khong tim thay Maven (mvn) trong PATH!
    echo Hay cai dat Apache Maven 3.9+ roi mo lai terminal.
    pause
    exit /b 1
)

echo Dang khoi dong backend tai http://localhost:8080 ...
echo Lan dau chay se phai tai thu vien, vui long doi 2-5 phut.
echo.
call mvn spring-boot:run

pause

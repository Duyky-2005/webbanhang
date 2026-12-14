@echo off
chcp 65001 >nul
title OnlineShop - Khoi dong toan bo he thong

echo ==================================================
echo   ONLINESHOP - KHOI DONG TOAN BO HE THONG
echo   1. Backend  (Spring Boot, port 8080) - cua so 1
echo   2. Frontend (React + Vite, port 3000) - cua so 2
echo ==================================================
echo.

echo [1/2] Dang khoi dong BACKEND trong cua so moi...
start "OnlineShop Backend (de cua so nay mo)" "%~dp0chay-backend.bat"

echo Doi 10 giay de backend khoi dong xong...
timeout /t 10 /nobreak >nul

echo [2/2] Dang khoi dong FRONTEND trong cua so moi...
start "OnlineShop Frontend (de cua so nay mo)" "%~dp0chay-frontend.bat"

echo.
echo ==================================================
echo   HOAN TAT! Sau khi cua so Frontend chay xong:
echo   Mo trinh duyet truy cap:  http://localhost:3000
echo   Tai khoan mau: user@onlineshop.vn / 123456
echo                  admin@onlineshop.vn / 123456
echo ==================================================
echo.
echo Cua so nay co the dong, KHONG duong 2 cua so Backend va Frontend.
pause

@echo off
title Smart Agriculture Management System - Server Launcher
color 0A

echo ===================================================================
echo     SMART AGRICULTURE FARM OPERATIONS & CROP LIFECYCLE SYSTEM
echo ===================================================================
echo.

echo [1/3] Starting MySQL 8.0 Server on port 3306...
start "SmartAgri - MySQL Server" /min "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" --datadir="d:\Smart_Agriculture_Management_System\mysql_data" --port=3306 --console

timeout /t 3 /nobreak >nul

echo [2/3] Starting Spring Boot Backend on port 8080...
cd /d "d:\Smart_Agriculture_Management_System\backend"
set JAVA_HOME=C:\Program Files\Java\jdk-26.0.2
start "SmartAgri - Backend (Spring Boot 8080)" cmd /k ".\mvnw.cmd spring-boot:run"

timeout /t 5 /nobreak >nul

echo [3/3] Starting React Vite Frontend on port 5173...
cd /d "d:\Smart_Agriculture_Management_System\frontend"
start "SmartAgri - Frontend (React Vite 5173)" cmd /k "npx vite --host 127.0.0.1 --port 5173"

timeout /t 3 /nobreak >nul

echo.
echo ===================================================================
echo   ALL 3 SERVICES LAUNCHED SUCCESSFULLY!
echo.
echo   Frontend Web Application:  http://localhost:5173
echo   Backend REST API:         http://localhost:8080
echo   MySQL Database:           127.0.0.1:3306
echo.
echo   Farmer Credentials:  farmer@smartagri.com / Farmer@123
echo   Admin Credentials:   admin@smartagri.com / Admin@123
echo   Worker Credentials:  worker@smartagri.com / Worker@123
echo ===================================================================
echo.
echo Opening Web Application in your default browser...
start http://localhost:5173
pause

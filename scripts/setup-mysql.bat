@echo off
echo ========================================
echo MySQL Setup for Cosmopolitan Portal
echo ========================================
echo.

REM Check for Administrator privileges
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: This script requires Administrator privileges
    echo Please right-click this file and select "Run as Administrator"
    echo.
    pause
    exit /b 1
)

echo Step 1: Setting MySQL path...
set MYSQL_HOME=C:\Program Files\MySQL\MySQL Server 8.4
set PATH=%MYSQL_HOME%\bin;%PATH%

echo Step 2: Creating data directory...
if not exist "C:\ProgramData\MySQL\data" (
    mkdir "C:\ProgramData\MySQL\data"
)

echo Step 3: Initializing MySQL...
cd /d "%MYSQL_HOME%\bin"
mysqld --initialize-insecure --datadir="C:\ProgramData\MySQL\data" --console

echo Step 4: Installing MySQL as Windows Service...
mysqld --install MySQL84 --defaults-file="%MYSQL_HOME%\my.ini"

echo Step 5: Starting MySQL service...
net start MySQL84

echo Step 6: Waiting for MySQL to start...
timeout /t 5 /nobreak >nul

echo Step 7: Setting root password...
mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY 'Password'; FLUSH PRIVILEGES;"

echo Step 8: Creating database...
mysql -u root -pPassword -e "CREATE DATABASE IF NOT EXISTS cosmopolitanedu_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

echo Step 9: Importing SQL file...
cd /d "C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal"
mysql -u root -pPassword cosmopolitanedu_db < cosmopolitanedu_db_6.sql

echo.
echo ========================================
echo MySQL Setup Complete!
echo ========================================
echo.
echo Database Connection Details:
echo   Host: localhost
echo   Port: 3306
echo   User: root
echo   Password: Password
echo   Database: cosmopolitanedu_db
echo.
echo Next steps:
echo   1. cd cosmopolitan-portal
echo   2. npx prisma db pull
echo   3. npx prisma generate
echo.
pause

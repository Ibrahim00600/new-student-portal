@echo off
echo =======================================
echo  COSMOPOLITAN STUDENT PORTAL STARTUP
echo =======================================
echo.

cd /d "%~dp0"

echo Checking if MySQL is running...
net start | find "MySQL95" >nul
if %errorlevel% == 0 (
    echo ✅ MySQL is running!
) else (
    echo ❌ MySQL is not running!
    echo Please run PowerShell as Administrator and execute: Start-Service MySQL95
    echo Then run this script again.
    pause
    exit /b 1
)

echo.
echo Starting Student Portal...
echo Portal will be available at: http://localhost:3002
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev

pause
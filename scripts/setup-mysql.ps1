# MySQL Installation Script for Cosmopolitan Portal
# This script will download and install MySQL Community Server

Write-Host "=== MySQL Installation for Cosmopolitan Portal ===" -ForegroundColor Cyan

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: This script requires Administrator privileges" -ForegroundColor Red
    Write-Host "Please right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    exit 1
}

# MySQL Installer URL (Community Edition)
$mysqlInstallerUrl = "https://dev.mysql.com/get/Downloads/MySQLInstaller/mysql-installer-community-8.0.40.0.msi"
$installerPath = "$env:TEMP\mysql-installer.msi"

Write-Host "`nDownloading MySQL Installer..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri $mysqlInstallerUrl -OutFile $installerPath -UseBasicParsing
    Write-Host "Download complete!" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Failed to download MySQL installer" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host "`nInstalling MySQL Server..." -ForegroundColor Yellow
Write-Host "This may take several minutes..." -ForegroundColor Gray

# Install MySQL with default settings
$installArgs = @(
    "/i"
    $installerPath
    "/quiet"
    "/norestart"
    "ADDLOCAL=ALL"
)

try {
    Start-Process "msiexec.exe" -ArgumentList $installArgs -Wait -NoNewWindow
    Write-Host "MySQL installation completed!" -ForegroundColor Green
} catch {
    Write-Host "ERROR: MySQL installation failed" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host "`n=== Installation Complete ===" -ForegroundColor Green
Write-Host "`nNext Steps:" -ForegroundColor Cyan
Write-Host "1. MySQL Server should now be running as a Windows service"
Write-Host "2. Default root password may be empty or set during installation"
Write-Host "3. Configure root password if needed: mysqladmin -u root password 'Password'"
Write-Host "4. Import database: mysql -u root -pPassword < cosmopolitanedu_db_6.sql"
Write-Host "5. Run Prisma commands in the project directory"

Write-Host "`nPress any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

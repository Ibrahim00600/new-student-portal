# MySQL Setup Guide for Cosmopolitan Portal

## Current Status

- ✅ MySQL 8.4.6 installed at: `C:\Program Files\MySQL\MySQL Server 8.4`
- ✅ SQL file located at: `cosmopolitan-portal\cosmopolitanedu_db_6.sql`
- ⏳ MySQL needs initialization and configuration

## Quick Setup (Choose One Method)

### Method 1: Run Initialization Script (Recommended - 2 minutes)

1. **Open PowerShell as Administrator:**
   - Press `Windows Key`
   - Type "PowerShell"
   - Right-click "Windows PowerShell"
   - Select "Run as Administrator"

2. **Navigate to project and run script:**
   ```powershell
   cd "C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal"
   .\init-mysql.ps1
   ```

3. **The script will automatically:**
   - Initialize MySQL data directory
   - Install MySQL as Windows Service
   - Start the service
   - Set root password to `Password`
   - Create `cosmopolitanedu_db` database

4. **After script completes, import SQL file:**
   ```bash
   mysql -u root -pPassword cosmopolitanedu_db < cosmopolitanedu_db_6.sql
   ```

5. **Run Prisma commands:**
   ```bash
   cd cosmopolitan-portal
   npx prisma db pull
   npx prisma generate
   ```

---

### Method 2: Manual Setup (5-10 minutes)

#### Step 1: Initialize MySQL

Open PowerShell as Administrator and run:

```powershell
cd "C:\Program Files\MySQL\MySQL Server 8.4\bin"
.\mysqld.exe --initialize --console
```

**Important:** Copy the temporary root password that appears in the console output (looks like: `root@localhost: Abc123xyz!`)

#### Step 2: Install MySQL Service

```powershell
.\mysqld.exe --install MySQL84
```

#### Step 3: Start MySQL Service

```powershell
net start MySQL84
```

#### Step 4: Change Root Password

```bash
mysql -u root -p
# Enter the temporary password you copied earlier

# Then run these SQL commands:
ALTER USER 'root'@'localhost' IDENTIFIED BY 'Password';
FLUSH PRIVILEGES;
exit;
```

#### Step 5: Create Database

```bash
mysql -u root -pPassword -e "CREATE DATABASE cosmopolitanedu_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

#### Step 6: Import SQL File

```bash
cd "C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal"
mysql -u root -pPassword cosmopolitanedu_db < cosmopolitanedu_db_6.sql
```

#### Step 7: Run Prisma Commands

```bash
cd cosmopolitan-portal
npx prisma db pull
npx prisma generate
```

---

### Method 3: Run MySQL Standalone (For Development Only)

If you can't get Administrator access, run MySQL without installing as a service:

1. **Initialize data directory (one-time):**
   ```powershell
   cd "C:\Program Files\MySQL\MySQL Server 8.4\bin"
   .\mysqld.exe --initialize-insecure --datadir="C:\Users\NEW USER\mysql-data"
   ```

2. **Start MySQL server (run each time):**
   ```powershell
   .\mysqld.exe --datadir="C:\Users\NEW USER\mysql-data" --console
   ```
   Keep this window open while working.

3. **In a new terminal, set password:**
   ```bash
   mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY 'Password';"
   ```

4. **Follow steps 5-7 from Method 2**

---

## Verification

After setup, verify MySQL is working:

```bash
# Test connection
mysql -u root -pPassword -e "SELECT VERSION();"

# Check database exists
mysql -u root -pPassword -e "SHOW DATABASES;" | grep cosmopolitanedu_db

# Check tables imported
mysql -u root -pPassword cosmopolitanedu_db -e "SHOW TABLES;"
```

## Project Connection Details

Your `.env` file is already configured with:

```env
DATABASE_URL="mysql://root:Password@localhost:3306/cosmopolitanedu_db"
```

## Troubleshooting

### "Access Denied" Error
- Make sure you're using the correct password: `Password`
- Try resetting password: `mysqladmin -u root password Password`

### "Can't Connect to MySQL Server"
- Check if service is running: `net start MySQL84` or `sc query MySQL84`
- Check port 3306 is not blocked: `netstat -an | find "3306"`

### "Database Does Not Exist"
- Create it manually: `mysql -u root -pPassword -e "CREATE DATABASE cosmopolitanedu_db;"`

### Permission Errors
- Run PowerShell as Administrator for all setup commands

## Next Steps After MySQL Setup

1. ✅ Import database (cosmopolitanedu_db_6.sql)
2. ✅ Run `npx prisma db pull` to introspect schema
3. ✅ Run `npx prisma generate` to generate Prisma Client
4. ✅ Run `npx prisma studio` to verify database (optional)
5. ✅ Start development server: `npm run dev`
6. ✅ Begin Phase 2: Authentication System

---

**MySQL Version:** 8.4.6
**Installation Date:** October 14, 2025
**Project:** Cosmopolitan Student Portal

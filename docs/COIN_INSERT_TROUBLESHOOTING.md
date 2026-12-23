# Troubleshooting: Coins Not Adding Time

## Issue: Client app runs but inserting coins doesn't add time

## Common Causes & Fixes

### 1. WRONG IP ADDRESS (Most Common!)

**Problem**: Config file has old IP `15.15.19.47` but server is now at `15.15.19.24`

**Fix**: Update all appsettings files before rebuilding

**In Development PC - Run these commands in Command Prompt**:

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp

echo {"BaseUrl": "http://15.15.19.24/api","ApiToken": "pisonet_secure_token_2024_change_in_production","MachineCode": "PC-01","CoinsPerMinute": 1} > appsettings.PC-01.json

echo {"BaseUrl": "http://15.15.19.24/api","ApiToken": "pisonet_secure_token_2024_change_in_production","MachineCode": "PC-02","CoinsPerMinute": 1} > appsettings.PC-02.json

echo {"BaseUrl": "http://15.15.19.24/api","ApiToken": "pisonet_secure_token_2024_change_in_production","MachineCode": "PC-03","CoinsPerMinute": 1} > appsettings.PC-03.json
```

Then rebuild:
```cmd
build-all.bat
```

Then copy the NEW files from `publish\PC-01\` to client PC again.

---

### 2. API Token Mismatch

**Problem**: Client sends one token, server expects another

**Check in PuTTY**:
```bash
# Check what token the server expects
cat /home/richard/CentralizedPisoNet/app/Http/Middleware/ApiTokenMiddleware.php | grep token
```

**Fix**: Make sure both match:
- Client `appsettings.json`: `"ApiToken": "pisonet_secure_token_2024_change_in_production"`
- Server `ApiTokenMiddleware.php`: same token

---

### 3. Machine Not in Database

**Problem**: PC-01 doesn't exist in `machines` table

**Check in PuTTY**:
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM machines WHERE machine_code='PC-01';"
```

If empty, add it:
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
INSERT INTO machines (machine_name, machine_code, status, created_at, updated_at) VALUES
('PC Unit 1', 'PC-01', 'offline', NOW(), NOW())
ON DUPLICATE KEY UPDATE machine_name=VALUES(machine_name);
SQL
```

---

### 4. Rates Not Configured

**Problem**: No coin rates set in database

**Check in PuTTY**:
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM rates;"
```

If empty, add rates:
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
INSERT INTO rates (coin_value, minutes_given, created_at, updated_at) VALUES
(1, 5, NOW(), NOW()),
(5, 30, NOW(), NOW()),
(10, 60, NOW(), NOW()),
(20, 120, NOW(), NOW())
ON DUPLICATE KEY UPDATE minutes_given=VALUES(minutes_given);
SQL
```

---

### 5. Network/Firewall Issue

**Problem**: Client can't reach server at 15.15.19.24

**Test from Client PC**:

Open Command Prompt on client PC:
```cmd
ping 15.15.19.24
```

Should reply. If timeout, check:
- Both PCs on same network
- Firewall not blocking
- Server IP is actually 15.15.19.24

Test API directly:
```cmd
curl http://15.15.19.24/api/machines/PC-01/heartbeat
```

---

## Quick Diagnostic Test

### On Client PC (where app is running)

1. Open `C:\clientapp\pc-01\appsettings.json` in Notepad
2. Check the `BaseUrl` - should be `http://15.15.19.24/api`
3. If wrong, fix it and restart the app

### On Server (PuTTY)

```bash
# Check if server received any requests from client
tail -50 /home/richard/CentralizedPisoNet/storage/logs/laravel.log
```

Should see API calls from PC-01. If not, it's a network/connection issue.

---

## Step-by-Step Fix Process

### Step 1: Update Config Files (Development PC)

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
notepad appsettings.PC-01.json
```

Change to:
```json
{
  "BaseUrl": "http://15.15.19.24/api",
  "ApiToken": "pisonet_secure_token_2024_change_in_production",
  "MachineCode": "PC-01",
  "CoinsPerMinute": 1
}
```

Save and close.

### Step 2: Rebuild

```cmd
build-all.bat
```

### Step 3: Re-deploy to Client PC

1. Delete old files in `C:\clientapp\pc-01\`
2. Copy new files from `publish\PC-01\` to `C:\clientapp\pc-01\`
3. Run `PisonetClientApp.exe`

### Step 4: Test

1. Click "Insert Coin" button
2. Add 1 coin (should show +5 minutes)
3. Click "Done"
4. Should see time counter appear

### Step 5: Check Dashboard

Open browser: `http://15.15.19.24/dashboard`
- PC-01 should show "Online"
- After inserting coins, should show "Busy"
- Transactions page should show new entry

---

## If Still Not Working

Run this complete diagnostic:

**On Server (PuTTY)**:
```bash
# 1. Check machines exist
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM machines;"

# 2. Check rates exist
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM rates;"

# 3. Check if any sessions created
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM sessions ORDER BY start_time DESC LIMIT 5;"

# 4. Check if any coin inserts
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM coin_inserts ORDER BY inserted_time DESC LIMIT 5;"

# 5. Check Laravel logs
tail -100 /home/richard/CentralizedPisoNet/storage/logs/laravel.log
```

**On Client PC**:
```cmd
# Test network connectivity
ping 15.15.19.24

# Test API
curl http://15.15.19.24/api/machines/PC-01/heartbeat -H "X-API-Token: pisonet_secure_token_2024_change_in_production"
```

---

## Most Likely Fix

**The IP address is wrong!**

1. Update `appsettings.PC-01.json` to use `15.15.19.24`
2. Rebuild with `build-all.bat`
3. Copy new files to client PC
4. Run again

This should fix it! 🚀

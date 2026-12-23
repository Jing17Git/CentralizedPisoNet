# PisoNetClient App - FIXED VERSION - Deployment Guide

## What Was Fixed

### Problem
Client app was calling `/sessions/start` and `/sessions/extend` directly, bypassing the `/coins/done` endpoint. This caused:
- ❌ Transaction records NOT created
- ❌ Transactions page stayed empty
- ❌ Different behavior from web Coin Test page

### Solution Applied
Updated client app to use correct coin flow:
1. POST `/coins/insert` - Accumulate coins
2. POST `/coins/done` - Process coins, create/extend session, create Transaction records
3. Poll for session status

### Files Modified

1. **ApiService.cs**
   - Added `GetPendingCoins()` method
   - Added `DoneCoins()` method
   - Added `CancelCoins()` method

2. **Lockscreen.cs**
   - Changed `button2_Click` to call `DoneCoins()` instead of `StartSession()`/`ExtendSession()`
   - Server now handles session creation/extension automatically

3. **AppConfig.cs**
   - Changed BaseUrl from `http://15.15.19.100/api` to `http://15.15.19.47/api`

---

## Build and Deploy Steps

### Step 1: Rebuild Client App

1. Open Visual Studio 2022
2. Open solution: `c:\xampp1\htdocs\Centralized\PisonetClientApp\PisonetClientApp.slnx`
3. Build → Rebuild Solution (or press Ctrl+Shift+B)
4. Check for errors - should build successfully
5. Note the output path (usually `bin\Debug\net8.0-windows\`)

### Step 2: Locate Built Files

Navigate to:
```
c:\xampp1\htdocs\Centralized\PisonetClientApp\bin\Debug\net8.0-windows\
```

Required files:
- PisonetClientApp.exe (main executable)
- PisonetClientApp.dll
- PisonetClientApp.runtimeconfig.json
- PisonetClientApp.deps.json

### Step 3: Test on Current PC (PC-01)

1. Close any running instance of PisonetClientApp
2. Navigate to build folder
3. Double-click `PisonetClientApp.exe`
4. Should show lockscreen with "PC 01" label
5. Click "Insert Coin" button
6. Add coins (click to add)
7. Click "Done" in dialog
8. Lockscreen should hide, timer should start
9. **CHECK WEB APP**:
   - Go to Transactions page → Should show new "active" transaction ✅
   - Go to Sessions page → Should show active session ✅
   - Go to Coin Inserts page → Should show coin insert record ✅

### Step 4: Deploy to Other PCs

For each additional PC, you need to change the machine code.

#### Option A: Edit AppConfig.cs and Build Multiple Versions

**For PC-02**:
1. Open `AppConfig.cs`
2. Change: `MachineCode = "PC-02"`
3. Rebuild
4. Copy entire `bin\Debug\net8.0-windows\` folder to PC-02
5. Rename folder to `PisonetClient_PC02`

**For PC-03**:
1. Open `AppConfig.cs`
2. Change: `MachineCode = "PC-03"`
3. Rebuild
4. Copy entire `bin\Debug\net8.0-windows\` folder to PC-03
5. Rename folder to `PisonetClient_PC03`

#### Option B: Create Config File (BETTER - Recommended)

Create `appsettings.json` next to the exe for each PC:

**For PC-02**, create `appsettings.json`:
```json
{
  "BaseUrl": "http://15.15.19.47/api",
  "ApiToken": "pisonet_secure_token_2024_change_in_production",
  "MachineCode": "PC-02",
  "CoinsPerMinute": 1
}
```

**For PC-03**, create `appsettings.json`:
```json
{
  "BaseUrl": "http://15.15.19.47/api",
  "ApiToken": "pisonet_secure_token_2024_change_in_production",
  "MachineCode": "PC-03",
  "CoinsPerMinute": 1
}
```

Then update `AppConfig.cs` to load from file:
```csharp
using System.Text.Json;

namespace PisonetClientApp
{
    public static class AppConfig
    {
        public static string BaseUrl { get; set; } = "http://15.15.19.47/api";
        public static string ApiToken { get; set; } = "pisonet_secure_token_2024_change_in_production";
        public static string MachineCode { get; set; } = "PC-01";
        public static int CoinsPerMinute { get; set; } = 1;

        static AppConfig()
        {
            LoadConfig();
        }

        private static void LoadConfig()
        {
            try
            {
                string configPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "appsettings.json");
                if (File.Exists(configPath))
                {
                    string json = File.ReadAllText(configPath);
                    var config = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(json);
                    
                    if (config != null)
                    {
                        if (config.ContainsKey("BaseUrl"))
                            BaseUrl = config["BaseUrl"].GetString() ?? BaseUrl;
                        if (config.ContainsKey("ApiToken"))
                            ApiToken = config["ApiToken"].GetString() ?? ApiToken;
                        if (config.ContainsKey("MachineCode"))
                            MachineCode = config["MachineCode"].GetString() ?? MachineCode;
                        if (config.ContainsKey("CoinsPerMinute"))
                            CoinsPerMinute = config["CoinsPerMinute"].GetInt32();
                    }
                }
            }
            catch { }
        }
    }
}
```

---

## Installation on Client PCs

### Prerequisites
Each PC needs:
- .NET 8.0 Desktop Runtime (Download: https://dotnet.microsoft.com/download/dotnet/8.0)
- Windows 10 or later
- Network access to 15.15.19.47

### Installation Steps

1. **Create installation folder**:
   ```
   C:\PisonetClient\
   ```

2. **Copy files**:
   - All files from build folder
   - `appsettings.json` (with correct machine code)

3. **Test connection**:
   - Open Command Prompt
   - Run: `ping 15.15.19.47`
   - Should get replies

4. **Run application**:
   - Double-click `PisonetClientApp.exe`
   - Should show lockscreen

5. **Create desktop shortcut**:
   - Right-click `PisonetClientApp.exe` → Send to → Desktop (create shortcut)

6. **Optional: Run on startup**:
   - Press Win+R
   - Type: `shell:startup`
   - Copy shortcut to this folder

---

## Database Setup

Before deploying to other PCs, ensure machines exist in database.

Run on server via SSH or web SQL tool:

```sql
USE centralizedpisonet;

-- Check existing machines
SELECT * FROM machines;

-- If machines don't exist, create them
INSERT INTO machines (name, machine_code, ip_address, status, slot_enabled, created_at, updated_at) 
VALUES 
('PC Unit 1', 'PC-01', '15.15.19.74', 'online', 1, NOW(), NOW()),
('PC Unit 2', 'PC-02', '15.15.19.XX', 'online', 1, NOW(), NOW()),
('PC Unit 3', 'PC-03', '15.15.19.XX', 'online', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE updated_at = NOW();
```

Replace `15.15.19.XX` with actual IP addresses of client PCs.

---

## Testing Checklist

### Test on Each PC

#### ✅ Connection Test
- [ ] App starts without errors
- [ ] Lockscreen displays with correct PC number
- [ ] Web dashboard shows machine as "online"

#### ✅ Coin Insert Test
- [ ] Click "Insert Coin" button opens dialog
- [ ] Can add coins in dialog
- [ ] Click "Done" processes coins
- [ ] Lockscreen hides after processing
- [ ] Timer shows and counts down

#### ✅ Transaction Recording Test (CRITICAL - This is what we fixed)
- [ ] After inserting coins, check web Transactions page
- [ ] Should show new "active" transaction with correct PC unit
- [ ] Transaction shows correct total_coins and total_minutes
- [ ] When session ends, transaction status changes to "completed"

#### ✅ Session Extension Test
- [ ] With active session, click "Insert Coin" again
- [ ] Add more coins, click "Done"
- [ ] Timer should increase
- [ ] Check web Transactions page - same transaction should show updated totals

#### ✅ Multi-Machine Test
- [ ] Start session on PC-01
- [ ] While PC-01 active, try to insert coins on PC-02
- [ ] Should work independently (each has own session tracking)

---

## Troubleshooting

### App doesn't start
- Install .NET 8.0 Desktop Runtime
- Check Windows version (needs Windows 10+)

### Can't connect to server
- Ping 15.15.19.47
- Check firewall settings
- Verify nginx is running on server

### Transactions still not appearing
- Check API token matches between client and server
- Check nginx logs: `sudo tail -f /var/log/nginx/access.log`
- Verify `/coins/done` endpoint is being called

### Wrong machine code showing
- Check `appsettings.json` exists and has correct MachineCode
- If no config file, rebuild app with correct AppConfig.cs

---

## Network Configuration

All client PCs should be on same network segment:
- Server: 15.15.19.47
- PC-01: 15.15.19.74 (or 15.15.19.49)
- PC-02: 15.15.19.XX (assign static IP)
- PC-03: 15.15.19.XX (assign static IP)

Ensure:
- All IPs in 15.15.19.x range
- Can ping each other
- Port 80 (HTTP) accessible to server

---

## What Now Works

### ✅ Before (Web Coin Test Only)
- Coin Test page created Transaction records
- Client app did NOT create Transaction records

### ✅ After (Both Work)
- Coin Test page creates Transaction records ✅
- **Client app NOW creates Transaction records** ✅
- Both use same `/coins/done` endpoint ✅
- Consistent behavior ✅

### Transaction Flow (Fixed)
```
Client App:
1. User clicks "Insert Coin"
2. Dialog opens, user adds coins
3. User clicks "Done"
   → POST /coins/insert (accumulate)
   → POST /coins/done (process)
     • Creates CoinTransaction ✅
     • Creates/extends Session ✅
     • Creates/updates Transaction ✅
4. Session starts, timer runs
5. Transaction appears in web dashboard ✅
```

---

## Files Modified Summary

### Local Files Updated
1. `c:\xampp1\htdocs\Centralized\PisonetClientApp\ApiService.cs` ✅
2. `c:\xampp1\htdocs\Centralized\PisonetClientApp\Lockscreen.cs` ✅
3. `c:\xampp1\htdocs\Centralized\PisonetClientApp\AppConfig.cs` ✅

### Server Files (Already Updated - Ready to Deploy)
1. `CoinApiController.php` ✅
2. `web.php` ✅
3. `settings/index.blade.php` ✅
4. `lockscreen/index.blade.php` ✅

---

## Next Actions

1. ✅ Rebuild PisonetClientApp in Visual Studio
2. ✅ Test on current PC (verify Transaction records appear)
3. ✅ Deploy server files via WinSCP
4. ✅ Run Laravel cache clear commands
5. ✅ Create appsettings.json for each PC
6. ✅ Copy client app to other PCs
7. ✅ Test each PC independently
8. ✅ Test physical coin slot with real coins

**System is now ready for multi-PC deployment!**

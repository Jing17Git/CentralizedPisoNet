# Heartbeat System Test Guide

## Good News!
✅ **Client app ALREADY has heartbeat code!**
- Sends heartbeat every 30 seconds
- Code is in `Lockscreen.cs` line 13-61

## How to Test

### Test 1: Rebuild Client App (Just to be sure latest code)

1. Open Visual Studio
2. Open `PisonetClientApp.slnx`
3. Build → Rebuild Solution
4. Copy from `bin/Release/net8.0-windows/win-x64/` to client PC

### Test 2: Verify Heartbeat Works

**Option A: Test on local PC first**

1. Run `PisonetClientApp.exe` on your development PC
2. Check database in PuTTY:

```bash
# Check machine status every 5 seconds
watch -n 5 'mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT machine_code, status, last_heartbeat FROM machines;"'
```

You should see:
- `status` changes to "online"
- `last_heartbeat` updates every 30 seconds

**Option B: Monitor server logs**

In PuTTY:
```bash
# Watch Laravel logs for heartbeat requests
tail -f /home/richard/CentralizedPisoNet/storage/logs/laravel.log
```

Run client app, you should see heartbeat requests logged.

### Test 3: Dashboard Shows Status

1. Run client app on PC-01
2. Open browser: `http://15.15.19.24/dashboard`
3. Should show: **PC-01: Online** (green badge)
4. Insert coins → Start session
5. Should show: **PC-01: Busy** (yellow badge)

## Troubleshooting

### Dashboard Still Shows Offline

**Check 1: Is machine in database?**
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM machines;"
```

If empty, add machines:
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
INSERT INTO machines (machine_name, machine_code, status, created_at, updated_at) VALUES
('PC Unit 1', 'PC-01', 'offline', NOW(), NOW()),
('PC Unit 2', 'PC-02', 'offline', NOW(), NOW()),
('PC Unit 3', 'PC-03', 'offline', NOW(), NOW());
SQL
```

**Check 2: Is client app calling heartbeat?**

Run client app, then check:
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT machine_code, status, last_heartbeat FROM machines WHERE machine_code='PC-01';"
```

If `last_heartbeat` is NULL or not updating:
- Check `AppConfig.cs` - verify MachineCode = "PC-01"
- Check API token matches
- Check network connectivity

**Check 3: Test heartbeat manually**

```bash
curl -X POST http://127.0.0.1/api/machines/PC-01/heartbeat \
  -H "Authorization: Bearer test-token-12345"
```

Should return:
```json
{"success":true,"message":"Heartbeat received","timestamp":"..."}
```

### Client App Not Sending Heartbeat

**Check AppConfig.cs:**
```csharp
public static class AppConfig
{
    public static string BaseUrl = "http://15.15.19.24/api";  // ← Check this IP
    public static string ApiToken = "test-token-12345";        // ← Check this matches
    public static string MachineCode = "PC-01";                // ← Check machine code
}
```

## Quick Fix Commands

### Reset all machines to offline
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
UPDATE machines SET status='offline', last_heartbeat=NULL;
SQL
```

### Manually set PC-01 online (for testing)
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
UPDATE machines SET status='online', last_heartbeat=NOW() WHERE machine_code='PC-01';
SQL
```

### Check if server received heartbeat in last minute
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
SELECT 
    machine_code, 
    status, 
    last_heartbeat,
    TIMESTAMPDIFF(SECOND, last_heartbeat, NOW()) as seconds_ago
FROM machines
WHERE last_heartbeat IS NOT NULL;
SQL
```

## Expected Behavior

| Scenario | Dashboard Status | Database Status |
|----------|------------------|-----------------|
| Client app running, no session | 🟢 Online | status='online', last_heartbeat updated |
| Client app running + active session | 🟡 Busy | status='online', has active session |
| Client app closed | 🔴 Offline | status='offline' or old last_heartbeat |

## Status

- ✅ Server code updated
- ✅ Client code already has heartbeat
- ✅ Migration run
- ⚠️ Need to test with actual client app
- ⚠️ May need to add machines to database

**Next Step**: Run client app and check if dashboard updates!

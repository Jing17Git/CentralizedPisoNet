# QUICK ACTION GUIDE - Deploy Fixed System

## Summary of Changes

### ✅ Server Side (Ready to Deploy)
- Fixed Transaction recording in CoinApiController
- Fixed Settings page route (no more 405 error)
- Fixed Lock Screen page route (no more 405 error)
- Fixed Rates page (already deployed)

### ✅ Client Side (Just Fixed)
- Fixed PisoNetClient app to call `/coins/done` endpoint
- Transaction records now created properly
- Changed server IP to 15.15.19.47

---

## ACTION 1: Deploy Server Files (5 minutes)

### Files to Upload via WinSCP to 15.15.19.47

**Connection**: 15.15.19.47, user: richard

| Local Path | Remote Path |
|------------|-------------|
| `c:\xampp1\htdocs\Centralized\CentralizedPisoNet\app\Http\Controllers\Api\CoinApiController.php` | `/var/www/CentralizedPisoNet/app/Http/Controllers/Api/CoinApiController.php` |
| `c:\xampp1\htdocs\Centralized\CentralizedPisoNet\routes\web.php` | `/var/www/CentralizedPisoNet/routes/web.php` |
| `c:\xampp1\htdocs\Centralized\CentralizedPisoNet\resources\views\admin\settings\index.blade.php` | `/var/www/CentralizedPisoNet/resources/views/admin/settings/index.blade.php` |
| `c:\xampp1\htdocs\Centralized\CentralizedPisoNet\resources\views\admin\lockscreen\index.blade.php` | `/var/www/CentralizedPisoNet/resources/views/admin/lockscreen/index.blade.php` |

### After Upload - Run via PuTTY

```bash
cd /var/www/CentralizedPisoNet
sudo php artisan route:clear
sudo php artisan cache:clear
sudo php artisan config:clear
sudo chown -R www-data:www-data /var/www/CentralizedPisoNet
sudo chmod -R 755 /var/www/CentralizedPisoNet
```

**Expected**: No errors, commands run successfully

---

## ACTION 2: Rebuild Client App (2 minutes)

### Steps
1. Open Visual Studio 2022
2. Open: `c:\xampp1\htdocs\Centralized\PisonetClientApp\PisonetClientApp.slnx`
3. Menu: Build → Rebuild Solution (Ctrl+Shift+B)
4. Wait for build to complete
5. Check Output window - should say "Build succeeded"

### Verify Files Created
Navigate to:
```
c:\xampp1\htdocs\Centralized\PisonetClientApp\bin\Debug\net8.0-windows\
```

Should see:
- PisonetClientApp.exe
- PisonetClientApp.dll
- Several other .dll and .json files

---

## ACTION 3: Test Current PC (5 minutes)

### Close Old Version
- If PisonetClientApp is running, close it

### Run New Version
1. Navigate to: `c:\xampp1\htdocs\Centralized\PisonetClientApp\bin\Debug\net8.0-windows\`
2. Double-click `PisonetClientApp.exe`
3. Should show lockscreen with "PC 01"

### Test Coin Insert
1. Click "Insert Coin" button
2. Click to add coins (e.g., 5 clicks = 5 pesos)
3. Click "Done" in dialog
4. Lockscreen should hide, timer should start

### Verify Transaction Created (CRITICAL TEST)
1. Open browser
2. Go to: `http://15.15.19.47/transactions`
3. Login if needed
4. **Should see new transaction with status "active"** ✅
5. Check total_coins and total_minutes are correct
6. Check PC unit shows "PC-01"

**If you see the transaction → SUCCESS! Client app is now working correctly**

### Test Extension
1. Click "Insert Coin" again (while session active)
2. Add more coins
3. Click "Done"
4. Timer should increase
5. Check Transactions page - same record should show higher totals

---

## ACTION 4: Prepare for Other PCs (5 minutes)

### Option A: Simple (Use Same Build)

For PC-02, create `appsettings.json`:
```json
{
  "BaseUrl": "http://15.15.19.47/api",
  "ApiToken": "pisonet_secure_token_2024_change_in_production",
  "MachineCode": "PC-02",
  "CoinsPerMinute": 1
}
```

Place file in same folder as PisonetClientApp.exe

**BUT**: Current code doesn't read from appsettings.json yet

### Option B: Rebuild for Each PC (Current Approach)

**For PC-02**:
1. Edit `AppConfig.cs`, change line: `MachineCode = "PC-02"`
2. Rebuild solution
3. Copy entire `bin\Debug\net8.0-windows\` folder
4. Transfer to PC-02

**For PC-03**:
1. Edit `AppConfig.cs`, change line: `MachineCode = "PC-03"`
2. Rebuild solution
3. Copy entire `bin\Debug\net8.0-windows\` folder
4. Transfer to PC-03

---

## ACTION 5: Verify Database (2 minutes)

### Check Machines Exist

Via SSH on server:
```bash
mysql -u root centralizedpisonet -e "SELECT * FROM machines;"
```

Should show:
- PC-01
- PC-02
- PC-03

### If Missing, Add via Web UI
1. Go to: `http://15.15.19.47/pc-units`
2. Click "Create New PC Unit"
3. Add PC-02 and PC-03

---

## TESTING CHECKLIST

### ✅ Web App Tests
- [ ] Login works
- [ ] Dashboard loads
- [ ] Transactions page loads
- [ ] Settings page can update (no 405 error)
- [ ] Lock Screen page can update (no 405 error)
- [ ] Rates page can update (no 405 error)

### ✅ Client App Tests (PC-01)
- [ ] App starts and shows lockscreen
- [ ] "Insert Coin" button works
- [ ] Can add coins in dialog
- [ ] "Done" processes coins
- [ ] Session starts, timer counts down
- [ ] **Transaction record appears in web dashboard** ← KEY TEST
- [ ] Can extend session with more coins
- [ ] Transaction record updates with new totals
- [ ] Session ends when timer reaches 0
- [ ] Transaction status changes to "completed"

### ✅ Physical Coin Slot Test (if ready)
- [ ] Coin listener service running
- [ ] Physical coins trigger coin_listener.py
- [ ] Coins accumulate in pending
- [ ] "Done" button processes coins
- [ ] Transaction records created

---

## If Something Goes Wrong

### Server Side Issues

**Problem**: 405 errors still appearing
- Check routes file was uploaded correctly
- Run cache clear commands again
- Check nginx logs: `sudo tail -f /var/log/nginx/error.log`

**Problem**: Transactions not appearing
- Check CoinApiController was uploaded
- Check Transaction model exists
- Check transactions table exists in database

### Client Side Issues

**Problem**: App won't start
- Install .NET 8.0 Desktop Runtime
- Check Windows version (needs Windows 10+)

**Problem**: Can't connect to server
- Ping 15.15.19.47
- Check server is running
- Check firewall

**Problem**: Transactions still not appearing
- Check API token in .env matches client app
- Check nginx logs for 401 errors
- Verify `/coins/done` is being called (check nginx access.log)

---

## Success Criteria

### ✅ System is Working When:
1. Client app starts without errors
2. Can insert coins via dialog
3. Session starts and timer counts down
4. **Transaction records appear in web Transactions page**
5. Can extend sessions with more coins
6. Transaction totals update correctly
7. Sessions end properly
8. Transaction status changes to "completed"

### 🎯 Final Goal
- All 3 PCs can insert coins independently
- Each creates proper Transaction records
- Web dashboard shows all transactions
- Physical coin slot works with real coins
- System ready for production use

---

## Time Estimate

- Server deployment: 5 minutes
- Client rebuild: 2 minutes
- Testing: 5 minutes
- **Total: ~15 minutes to be fully operational**

---

## Files Reference

### Modified Today
1. Server: CoinApiController.php (Transaction updates)
2. Server: web.php (route fixes)
3. Server: settings/index.blade.php (form fix)
4. Server: lockscreen/index.blade.php (form fix)
5. Client: ApiService.cs (added coin endpoints)
6. Client: Lockscreen.cs (use done endpoint)
7. Client: AppConfig.cs (server IP update)

### Ready to Deploy
All files are updated locally and ready to deploy!

---

## NEXT IMMEDIATE STEP

**START HERE**: Upload the 4 server files via WinSCP, then run cache clear commands.

Once server is updated, rebuild and test client app on current PC.

If Transaction records appear in web dashboard → SUCCESS! Ready to deploy to other PCs.

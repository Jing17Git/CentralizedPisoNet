# FIX: Insert Coin Not Working - Complete Solution

## Problems Fixed

✅ **App opens with time already running** - Fixed: App now shows lockscreen until user clicks "Insert Coin"  
✅ **Coins don't add time** - Fixed: Dialog now polls for pending coins from physical slot  
✅ **Coin count not showing** - Fixed: Dialog displays coin count in real-time  
✅ **Slot not opening** - Fixed: Client app calls openSlot API when Insert Coin clicked  

---

## What Changed

### 1. Lockscreen.cs
- **Removed auto-polling**: Coin polling only starts when "Insert Coin" button clicked
- **Added slot control**: Opens coin slot when dialog opens, closes when dialog closes
- **Fixed auto-start issue**: No longer auto-processes pending coins on app load

### 2. InsertCoinDialog.cs
- **Added real-time polling**: Checks for pending coins every 1 second
- **Updates display**: Shows coin count and minutes automatically
- **Title updates**: Shows "Coins detected: X coin(s) = Y minutes"

### 3. ApiService.cs
- **Added OpenCoinSlot()**: Calls `/coin-test/open-slot/{machineCode}`
- **Added CloseCoinSlot()**: Calls `/coin-test/close-slot/{machineCode}`

---

## Deployment Steps

### Step 1: Rebuild Client App

On development PC, open Command Prompt:

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
build-all.bat
```

Wait for "ALL BUILDS COMPLETE!" message.

### Step 2: Copy to USB

Go to: `c:\xampp1\htdocs\Centralized\PisonetClientApp\publish\PC-01\`

Copy the entire `PC-01` folder to USB drive.

### Step 3: Deploy to Client Laptop

1. **On client laptop**, open the folder where you installed the app (e.g., `C:\clientapp\pc-01\`)

2. **Delete ALL old files** in that folder

3. **Copy new files** from USB `PC-01` folder into `C:\clientapp\pc-01\`

4. **Verify appsettings.json**:
   - Open `appsettings.json` in Notepad
   - Should show: `"BaseUrl": "http://15.15.19.24/api"`
   - Should show: `"MachineCode": "PC-01"`
   - Should show: `"CoinsPerMinute": 5`

### Step 4: Test

Run `PisonetClientApp.exe` on client laptop.

---

## How It Should Work Now

### Scenario 1: App Startup
1. App starts
2. Shows lockscreen with "Insert Coin" button
3. **No timer** - screen is locked
4. **No auto-processing** - waits for user action

### Scenario 2: User Inserts Coin
1. User clicks "Insert Coin" button
2. Dialog opens: "Waiting for coins - Insert coin into slot"
3. **Coin slot opens** (physical slot accepts coins)
4. User inserts 1 peso coin into physical slot
5. **Dialog updates**: Shows "1" coin count
6. **Title updates**: "Coins detected: 1 coin(s) = 5 minutes"
7. User clicks "Done"
8. **Timer appears**: 5:00 minutes
9. **Lockscreen hides**: PC is now unlocked
10. **Coin slot closes**: Returns coins if more inserted

### Scenario 3: Extend Time
1. User has active session (timer running)
2. User clicks "Insert Coin" on small status window
3. Dialog opens, coin slot opens
4. User inserts 1 more coin
5. Dialog shows "1 coin(s) = 5 minutes"
6. User clicks "Done"
7. **Timer increases**: +5 minutes added
8. Dialog closes, coin slot closes

### Scenario 4: Cancel
1. User clicks "Insert Coin"
2. Dialog opens, coin slot opens
3. User changes mind, clicks "Cancel"
4. Dialog closes
5. **Coin slot closes**: No coins processed
6. **Pending coins cleared**: Next user starts fresh

---

## Testing Checklist

### Test 1: App Starts Locked ✅
- [ ] Run app
- [ ] Should show lockscreen (not timer)
- [ ] Should show "Insert Coin" button

### Test 2: Insert Physical Coin ✅
- [ ] Click "Insert Coin" button
- [ ] Insert 1 peso coin into physical slot
- [ ] Coin count shows "1"
- [ ] Title shows "Coins detected: 1 coin(s) = 5 minutes"
- [ ] Click "Done"
- [ ] Timer shows 5:00 minutes
- [ ] Lockscreen disappears

### Test 3: Dashboard Shows Status ✅
- [ ] Open browser: `http://15.15.19.24/dashboard`
- [ ] Before inserting coin: PC-01 shows "Online" (green)
- [ ] After inserting coin: PC-01 shows "Busy" (yellow)
- [ ] After timer ends: PC-01 shows "Online" (green)

### Test 4: Transactions Recorded ✅
- [ ] Open: `http://15.15.19.24/transactions`
- [ ] Should see new transaction record
- [ ] Shows: PC-01, 1 coin, 5 minutes, today's date

### Test 5: Multiple Coins ✅
- [ ] Click "Insert Coin"
- [ ] Insert 3 coins (one at a time)
- [ ] Count increases: 1... 2... 3
- [ ] Title shows "3 coin(s) = 15 minutes"
- [ ] Click "Done"
- [ ] Timer shows 15:00 minutes

---

## Troubleshooting

### Problem: App still auto-starts with time
**Cause**: Old version still running or old session in database

**Fix**:
1. Close app completely
2. Delete old files, copy new files
3. Clear old session in PuTTY:
```bash
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
UPDATE sessions SET status='Ended' WHERE pc_unit_number=1;
SQL
```
4. Restart app

### Problem: Coin count doesn't update
**Cause**: Physical coin slot not connected or coin_listener not running

**Fix in PuTTY**:
```bash
# Check if coin listener is running
sudo systemctl status coin-listener

# If not running, start it
sudo systemctl start coin-listener

# Check logs
sudo journalctl -u coin-listener -f
```

Insert coin, should see logs like:
```
Pulse #1 on Pin 3
[PC-01] Coin: 1 pulse(s) = P1 = 5 min
```

### Problem: Slot doesn't open
**Cause**: API call failing or network issue

**Fix**:
1. Test from client PC command prompt:
```cmd
ping 15.15.19.24
```
Should reply. If timeout, check network.

2. Test API directly:
```cmd
curl http://15.15.19.24/coin-test/open-slot/PC-01
```
Should return `{"success":true}`

3. Check appsettings.json has correct IP

### Problem: "Done" button does nothing
**Cause**: No pending coins or API error

**Check in PuTTY**:
```bash
# Check if coins are in cache
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM machines WHERE machine_code='PC-01';"
```

Look at `slot_enabled` column:
- Should be `1` when dialog is open
- Should be `0` after clicking Done

---

## Expected Behavior Summary

| User Action | App Response | Physical Slot | Dashboard |
|-------------|-------------|---------------|-----------|
| App starts | Shows lockscreen | Closed | PC-01: Online |
| Click "Insert Coin" | Dialog opens | **Opens** | PC-01: Online |
| Insert 1 coin | Shows "1" coin | Accepts | PC-01: Online |
| Click "Done" | Timer 5:00 starts | **Closes** | PC-01: Busy |
| Timer runs | Counts down | Closed | PC-01: Busy |
| Timer ends | Lockscreen shows | Closed | PC-01: Online |
| Click "Cancel" | Dialog closes | **Closes** | PC-01: Online |

---

## Files Changed

1. ✅ `Lockscreen.cs` - Removed auto-polling, added slot control
2. ✅ `InsertCoinDialog.cs` - Added real-time coin detection
3. ✅ `ApiService.cs` - Added OpenCoinSlot and CloseCoinSlot methods
4. ✅ `AppConfig.cs` - Updated IP to 15.15.19.24
5. ✅ `appsettings.PC-01.json` - Updated IP and coin rate

---

## Status

✅ **Ready to deploy!**

Just run `build-all.bat` and copy the new files to client laptop.

The app will now:
- Start locked (no auto-time)
- Open coin slot only when Insert Coin clicked
- Show coin count in real-time
- Close slot after processing coins
- Send status to dashboard

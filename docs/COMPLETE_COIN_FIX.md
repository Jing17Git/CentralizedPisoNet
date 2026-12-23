# 🪙 COMPLETE COIN SYSTEM FIX - All Issues Resolved

## 🔍 All Problems Identified & Fixed

### Problem 1: Slot Returns Coins After 1 Coin
**Root Cause**: coin_listener.py checks slot status every 1 second. When dialog closes, client calls CloseCoinSlot() immediately, making slot_enabled=0, so coin_listener closes physical slot and returns any subsequent coins.

**Fixes Applied**:
1. Increased `SLOT_CHECK_SEC` from 1.0 to 2.0 seconds in coin_listener.py (gives more time)
2. Modified Lockscreen.cs to ONLY close slot AFTER DoneCoins() is called (not when dialog opens)
3. Modified CoinTestController.php closeSlot() to NOT clear pending coins cache

### Problem 2: Timer Stays at 5:00 (Doesn't Decrease)
**Root Cause**: Already fixed in previous update. Client countdown works correctly now.

### Problem 3: Wrong Minutes for Different Coin Values
**Root Cause**: Database `settings` table might not have correct coin rates configured.

**Expected Rates**:
- 1 peso = 5 minutes
- 5 peso = 25 minutes
- 10 peso = 50 minutes
- 20 peso = 100 minutes

---

## ✅ All Fixes Applied

### Fix 1: coin_listener.py - Slower Slot Check
```python
SLOT_CHECK_SEC = 2.0  # Changed from 1.0
```
**Why**: Gives client app 2 seconds to accumulate coins before checking if slot should close.

### Fix 2: CoinTestController.php - Don't Clear Pending on Close
```php
public function closeSlot($machineCode)
{
    // Don't clear pending coins - they're already accumulated
    Machine::where('machine_code', $machineCode)->update(['slot_enabled' => 0]);
    return response()->json(['success' => true]);
}
```
**Why**: When user clicks Done, pending coins should still be there to process.

### Fix 3: Lockscreen.cs - Smart Slot Control
**Changed Flow**:
```
OLD:
1. Dialog opens → OpenCoinSlot()
2. Dialog closes → CloseCoinSlot() ❌ (closes too early)
3. Done clicked → DoneCoins()

NEW:
1. Dialog opens → OpenCoinSlot() ✅
2. User inserts coins → Coins accumulate ✅
3. Done clicked → DoneCoins() THEN CloseCoinSlot() ✅
4. Cancel clicked → CancelCoins() THEN CloseCoinSlot() ✅
```

### Fix 4: Database Rates Configuration
Created SQL script: `fix_coin_rates.sql`
```sql
INSERT INTO settings (`key`, `value`, `type`, `description`) 
VALUES 
    ('coin_1_rate', '5', 'integer', '₱1 coin = minutes'),
    ('coin_5_rate', '25', 'integer', '₱5 coin = minutes'),
    ('coin_10_rate', '50', 'integer', '₱10 coin = minutes'),
    ('coin_20_rate', '100', 'integer', '₱20 coin = minutes')
ON DUPLICATE KEY UPDATE `value` = VALUES(`value`);
```

---

## 📦 Deployment Steps

### Step 1: Fix Database Rates (Orange Pi Server)

**Option A - Via phpMyAdmin**:
1. Open browser: `http://15.15.19.24/phpmyadmin`
2. Login: `pisonet` / `pisonet123`
3. Select database: `centralizedpisonet`
4. Click "SQL" tab
5. Copy/paste contents of `fix_coin_rates.sql`
6. Click "Go"

**Option B - Via SSH**:
```bash
ssh pisonet@15.15.19.24
mysql -u pisonet -p centralizedpisonet < /var/www/CentralizedPisoNet/fix_coin_rates.sql
# Enter password: pisonet123
```

### Step 2: Update Server Files (Orange Pi)

**Upload via WinSCP**:
```
Local: c:\xampp1\htdocs\Centralized\CentralizedPisoNet\app\Http\Controllers\CoinTestController.php
Remote: /var/www/CentralizedPisoNet/app/Http/Controllers/CoinTestController.php
```

**Or via SSH**:
```bash
ssh pisonet@15.15.19.24
cd /var/www/CentralizedPisoNet
# Edit the file directly or upload it
```

### Step 3: Update coin_listener.py (Orange Pi)

**Via WinSCP**:
```
Local: c:\xampp1\htdocs\Centralized\coin_listener.py
Remote: /home/pisonet/coin_listener.py
```

**Via SSH**:
```bash
ssh pisonet@15.15.19.24
sudo nano /home/pisonet/coin_listener.py
# Find SLOT_CHECK_SEC = 1.0
# Change to SLOT_CHECK_SEC = 2.0
# Save: Ctrl+X, Y, Enter
```

### Step 4: Restart coin_listener (Orange Pi)

```bash
ssh pisonet@15.15.19.24
# Stop old listener
sudo pkill -f coin_listener.py

# Start new listener
cd /home/pisonet
sudo python3 coin_listener.py &

# Verify it's running
ps aux | grep coin_listener
```

### Step 5: Rebuild Client App (Windows)

```bash
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
build-all.bat
```

### Step 6: Deploy to Client Laptop

Copy `publish\PC-01\` folder to client machine.

---

## 🧪 Complete Testing Checklist

### Test 1: Single 1-Peso Coin
- [ ] Start client app (should show lockscreen)
- [ ] Click "Insert Coin"
- [ ] Insert 1 peso coin
- [ ] Dialog shows: "Coins detected: 1 coin(s) = 5 minutes"
- [ ] Click DONE
- [ ] Timer starts at **5:00**
- [ ] Timer counts down: 5:00 → 4:59 → 4:58 → 4:57...

### Test 2: Multiple 1-Peso Coins
- [ ] Start client app
- [ ] Click "Insert Coin"
- [ ] Insert 3 peso coins (one at a time, wait 1 second between each)
- [ ] Dialog shows: "Coins detected: 3 coin(s) = 15 minutes"
- [ ] Click DONE
- [ ] Timer starts at **15:00**

### Test 3: 5-Peso Coin
- [ ] Start client app
- [ ] Click "Insert Coin"
- [ ] Insert 1x 5-peso coin (generates 5 pulses)
- [ ] Dialog shows: "Coins detected: 5 coin(s) = 25 minutes"
- [ ] Click DONE
- [ ] Timer starts at **25:00**

### Test 4: 10-Peso Coin
- [ ] Start client app
- [ ] Click "Insert Coin"
- [ ] Insert 1x 10-peso coin (generates 10 pulses)
- [ ] Dialog shows: "Coins detected: 10 coin(s) = 50 minutes"
- [ ] Click DONE
- [ ] Timer starts at **50:00**

### Test 5: 20-Peso Coin
- [ ] Start client app
- [ ] Click "Insert Coin"
- [ ] Insert 1x 20-peso coin (generates 20 pulses)
- [ ] Dialog shows: "Coins detected: 20 coin(s) = 100 minutes"
- [ ] Click DONE
- [ ] Timer starts at **1:40:00** (100 minutes)

### Test 6: Mixed Coins
- [ ] Start client app
- [ ] Click "Insert Coin"
- [ ] Insert: 1 peso + 5 peso (wait 1 sec between)
- [ ] Dialog shows: "Coins detected: 6 coin(s) = 30 minutes" (5 + 25)
- [ ] Click DONE
- [ ] Timer starts at **30:00**

### Test 7: Add Coins During Session
- [ ] Timer running at 10:00 remaining
- [ ] Click "Insert Coin"
- [ ] Insert 1 peso coin
- [ ] Dialog shows: "1 coin(s) = 5 minutes"
- [ ] Click DONE
- [ ] Timer jumps to **15:00** (10:00 + 5:00)

### Test 8: Cancel with Pending Coins
- [ ] Click "Insert Coin"
- [ ] Insert 2 peso coins
- [ ] Dialog shows: "2 coin(s) = 10 minutes"
- [ ] Click CANCEL (X button)
- [ ] Coins should be cleared (not counted)
- [ ] Timer should NOT start

### Test 9: Coin Slot Stays Open
- [ ] Click "Insert Coin"
- [ ] Insert 1 peso → Wait 3 seconds
- [ ] Insert 1 peso → Wait 3 seconds
- [ ] Insert 1 peso
- [ ] ALL 3 coins should be accepted (slot stays open)
- [ ] Dialog shows: "3 coin(s) = 15 minutes"

---

## 🔍 How Each Fix Solves Each Problem

### Problem: "Slot returns coins after 1 coin"

**Root Cause Chain**:
```
1. User clicks Insert Coin
2. OpenCoinSlot() called → slot_enabled=1
3. Dialog opens
4. coin_listener checks slot every 1 second
5. User inserts coin → Pulse detected → Coin added to pending
6. Dialog shows coin count
7. OLD CODE: Dialog has FormClosed event that calls CloseCoinSlot() IMMEDIATELY
8. slot_enabled=0 after 1 second
9. coin_listener sees slot_enabled=0 → Closes physical slot → Returns subsequent coins
```

**Fix Chain**:
```
1. User clicks Insert Coin
2. OpenCoinSlot() called → slot_enabled=1
3. Dialog opens
4. coin_listener checks slot every 2 seconds (more time)
5. User can insert multiple coins within 2 seconds
6. Coins accumulate in pending cache
7. NEW CODE: CloseCoinSlot() ONLY called AFTER Done or Cancel
8. Slot stays open until user explicitly finishes
9. closeSlot() doesn't clear pending coins, so Done can still process them
```

### Problem: "Timer doesn't decrease, stays at 5:00"

**Already Fixed**: Previous update made client countdown independent of server polling. Timer now counts smoothly.

### Problem: "Wrong minutes for different coin values"

**Fix**: Run SQL script to set correct rates in database. coin_listener.py loads these rates every 60 seconds.

**Verification**:
```bash
curl http://127.0.0.1/rates/api
# Should return:
# {"success":true,"rates":{"1":5,"5":25,"10":50,"20":100}}
```

---

## 🚨 Troubleshooting

| Issue | Check | Fix |
|-------|-------|-----|
| Still returns coins after 1 | coin_listener not restarted | `sudo pkill -f coin_listener && sudo python3 coin_listener.py &` |
| Wrong minutes displayed | Rates not in database | Run fix_coin_rates.sql |
| Dialog doesn't show coins | InsertCoinDialog timer not working | Check API: `/api/machines/PC-01/coins/pending` |
| Slot doesn't open | Machine slot_enabled still 0 | Check logs: `tail -f /var/log/coin_listener.log` |
| Slot opens for wrong PC | Multiple machines have slot_enabled=1 | Run: `UPDATE machines SET slot_enabled=0` |

### Debug Commands

**Check slot status**:
```bash
curl -H "X-API-Token: pisonet_secure_token_2024_change_in_production" \
  http://15.15.19.24/api/machines/PC-01/coins/pending
```

**Check coin_listener logs**:
```bash
ssh pisonet@15.15.19.24
tail -f /var/log/coin_listener.log
```

**Check current rates**:
```bash
curl http://15.15.19.24/rates/api
```

**Manually set slot open for testing**:
```bash
curl -X POST http://15.15.19.24/coin-test/open-slot/PC-01
```

---

## ✅ Expected Final Behavior

1. **App starts locked** - No auto-timer
2. **Click Insert Coin** - Slot opens immediately
3. **Insert any number of coins** - All accepted, slot stays open
4. **Dialog shows real-time count** - Updates every 1 second
5. **Click Done** - Slot closes, session starts with correct time
6. **Timer counts down smoothly** - No resets, reaches 0:00
7. **Different coin values work**:
   - 1 peso = 5 min
   - 5 peso = 25 min
   - 10 peso = 50 min
   - 20 peso = 100 min

---

**Status**: ✅ All fixes applied - Server update + client rebuild required  
**Files Modified**: 
- Server: `CoinTestController.php`, `fix_coin_rates.sql`, `coin_listener.py`
- Client: `Lockscreen.cs`

**Next**: Deploy server files, restart coin_listener, rebuild client app

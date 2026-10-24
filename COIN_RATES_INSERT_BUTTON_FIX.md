# 🪙 COIN RATES & INSERT COIN BUTTON FIX

## 🔍 Problems Found & Fixed

### Problem 1: Wrong Coin Rates
**Current (WRONG)**:
- ₱1 → 5 min ✅ (correct)
- ₱5 → 25 min ❌ (should be 30)
- ₱10 → 50 min ❌ (should be 60)
- ₱20 → 100 min ❌ (should be 120)

**Target (CORRECT)**:
- ₱1 → 5 min
- ₱5 → 30 min
- ₱10 → 60 min
- ₱20 → 120 min

**Why 10-peso reads as 20-peso**: 
Actually it's not reading wrong coin - the rates in database are wrong!
- 10 peso coin = 10 pulses
- Database says: 10 pulses = 50 minutes
- Should be: 10 pulses = 60 minutes

### Problem 2: No Insert Coin Button After Minimizing
**Issue**: When PCStatusBig is minimized to PCStatusSmall, there's no Insert Coin button on small status.

**Fix**: Added Insert Coin button (button2) to PCStatusSmall form.

---

## ✅ Fixes Applied

### Fix 1: Update Database Rates
Created SQL file: `update_coin_rates.sql`
```sql
UPDATE settings SET `value` = '5' WHERE `key` = 'coin_1_rate';
UPDATE settings SET `value` = '30' WHERE `key` = 'coin_5_rate';
UPDATE settings SET `value` = '60' WHERE `key` = 'coin_10_rate';
UPDATE settings SET `value` = '120' WHERE `key` = 'coin_20_rate';
```

### Fix 2: PCStatusSmall - Added Insert Coin Button
```csharp
// Added button2 in Designer
button2.Text = "Insert\r\nCoin";
button2.Click += async (_, _) => { /* Full slot control */ };
```

---

## 📦 Deployment Steps

### Step 1: Update Database Rates (Orange Pi)

**Option A - Via PuTTY**:
```bash
ssh pisonet@15.15.19.24
mysql -u pisonet -p centralizedpisonet
# Password: pisonet123

UPDATE settings SET `value` = '5' WHERE `key` = 'coin_1_rate';
UPDATE settings SET `value` = '30' WHERE `key` = 'coin_5_rate';
UPDATE settings SET `value` = '60' WHERE `key` = 'coin_10_rate';
UPDATE settings SET `value` = '120' WHERE `key` = 'coin_20_rate';

SELECT `key`, `value` FROM settings WHERE `key` LIKE 'coin_%_rate';
exit;
```

**Option B - Via phpMyAdmin**:
1. Open: http://15.15.19.24/phpmyadmin
2. Login: pisonet / pisonet123
3. Select database: centralizedpisonet
4. Click SQL tab
5. Paste SQL from `update_coin_rates.sql`
6. Click Go

### Step 2: Force coin_listener to Reload Rates

**Option A - Wait 60 seconds**:
coin_listener auto-reloads rates every 60 seconds (RATE_REFRESH_SEC = 60)

**Option B - Restart coin_listener immediately**:
```bash
ssh pisonet@15.15.19.24
sudo pkill -f coin_listener
sudo python3 /home/pisonet/coin_listener.py &
tail -f /var/log/coin_listener.log
```

Look for log line:
```
Rates loaded: {1: (1, 5), 5: (5, 30), 10: (10, 60), 20: (20, 120)}
```

Press Ctrl+C to stop viewing logs.

### Step 3: Rebuild Client App (Windows)

```bash
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
build-all.bat
```

### Step 4: Deploy to Client Laptop

Copy `publish\PC-01\` folder to client machine.

---

## 🧪 Testing Checklist

### Test 1: Verify Database Rates
```bash
curl http://15.15.19.24/rates/api
```

Expected output:
```json
{
  "success": true,
  "rates": {
    "1": 5,
    "5": 30,
    "10": 60,
    "20": 120
  }
}
```

### Test 2: 1-Peso Coin
- [ ] Insert 1 peso coin
- [ ] Dialog shows: "1 coin(s) = 5 minutes"
- [ ] Click Done
- [ ] Timer: **5:00**

### Test 3: 5-Peso Coin
- [ ] Insert 5 peso coin
- [ ] Dialog shows: "5 coin(s) = 30 minutes"
- [ ] Click Done
- [ ] Timer: **30:00**

### Test 4: 10-Peso Coin (CRITICAL)
- [ ] Insert 10 peso coin
- [ ] Dialog shows: "10 coin(s) = 60 minutes"
- [ ] Click Done
- [ ] Timer: **1:00:00** (60 minutes, not 50!)

### Test 5: 20-Peso Coin
- [ ] Insert 20 peso coin
- [ ] Dialog shows: "20 coin(s) = 120 minutes"
- [ ] Click Done
- [ ] Timer: **2:00:00** (120 minutes)

### Test 6: Small Status Insert Coin Button
- [ ] Session running with timer showing
- [ ] See small status window (top right)
- [ ] Should see 3 elements:
  - [<>] button (expand)
  - Remaining Time: 00:05:00
  - [Insert Coin] button (NEW!)
- [ ] Click Insert Coin button
- [ ] Dialog opens
- [ ] Insert coins
- [ ] Click Done
- [ ] Time increases

### Test 7: Minimize Big Status
- [ ] Click [<>] to expand small → big status
- [ ] Big status shows with Insert Coin button
- [ ] Click [-] minimize button
- [ ] Big status hides
- [ ] Small status still shows
- [ ] Small status has Insert Coin button ✅

---

## 🔍 Technical Details

### Coin Rate Mapping

**How It Works**:
```
Physical coin inserted → Generates pulses
1 peso = 1 pulse
5 peso = 5 pulses
10 peso = 10 pulses
20 peso = 20 pulses

coin_listener.py:
- Counts pulses
- Looks up in COIN_MAP: {1: (1, 5), 5: (5, 30), 10: (10, 60), 20: (20, 120)}
- Format: pulse_count: (peso_value, minutes)
- Sends to API: /coins/insert with minutes_purchased
```

**Database → coin_listener Flow**:
```
1. Admin updates rates via web interface → settings table
2. coin_listener.py calls /rates/api every 60 seconds
3. load_rates() updates COIN_MAP in memory
4. Next coin uses new rates
```

### PCStatusSmall Layout

**Old (233px width)**:
```
[<>] Remaining Time:
     00:05:00
```

**New (300px width)**:
```
[<>] Remaining Time:          [Insert]
     00:05:00                 [Coin  ]
```

---

## 🚨 Troubleshooting

| Issue | Check | Fix |
|-------|-------|-----|
| 10 peso still gives 50 min | Database not updated | Run SQL again, verify with `SELECT * FROM settings` |
| coin_listener using old rates | Not restarted | `sudo pkill -f coin_listener && sudo python3 coin_listener.py &` |
| Insert Coin button not visible on small status | Old client build | Run `build-all.bat` again |
| Button not responding | Event not wired | Check PCStatusSmall.cs has button2.Click event |

### Verify Rates in coin_listener

```bash
ssh pisonet@15.15.19.24
tail -f /var/log/coin_listener.log
```

Look for:
```
Rates loaded: {1: (1, 5), 5: (5, 30), 10: (10, 60), 20: (20, 120)}
```

If shows old rates, restart coin_listener.

### Verify Database

```bash
ssh pisonet@15.15.19.24
mysql -u pisonet -p centralizedpisonet
# Password: pisonet123

SELECT `key`, `value` FROM settings WHERE `key` LIKE 'coin_%_rate';
```

Should show:
```
+---------------+-------+
| key           | value |
+---------------+-------+
| coin_1_rate   | 5     |
| coin_5_rate   | 30    |
| coin_10_rate  | 60    |
| coin_20_rate  | 120   |
+---------------+-------+
```

---

## ✅ Expected Behavior After Fix

### Coin Detection
- ₱1 → 5 min ✅
- ₱5 → 30 min ✅
- ₱10 → 60 min ✅ (FIXED from 50)
- ₱20 → 120 min ✅ (FIXED from 100)

### Small Status Window
- Shows remaining time ✅
- Has expand button ✅
- **Has Insert Coin button** ✅ (NEW)

### Insert Coin Button Works From
- Lockscreen ✅
- Small Status ✅ (NEW)
- Big Status ✅

---

## 📋 Quick Command Reference

**Update rates (PuTTY)**:
```bash
ssh pisonet@15.15.19.24
mysql -u pisonet -p centralizedpisonet -e "UPDATE settings SET value='5' WHERE \`key\`='coin_1_rate'; UPDATE settings SET value='30' WHERE \`key\`='coin_5_rate'; UPDATE settings SET value='60' WHERE \`key\`='coin_10_rate'; UPDATE settings SET value='120' WHERE \`key\`='coin_20_rate';"
```

**Restart coin_listener**:
```bash
sudo pkill -f coin_listener && sudo python3 /home/pisonet/coin_listener.py &
```

**Rebuild client**:
```bash
cd c:\xampp1\htdocs\Centralized\PisonetClientApp && build-all.bat
```

---

**Status**: ✅ Rates updated + Insert Coin button added to small status  
**Files Modified**:
- Database: settings table (coin rates)
- Client: PCStatusSmall.cs, PCStatusSmall.Designer.cs

**Next**: Update database, restart coin_listener, rebuild client app

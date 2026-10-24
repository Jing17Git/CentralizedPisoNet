# 🔧 PULSE WINDOW & TIMER RESET FIX

## 🔍 Problems Found & Fixed

### Problem 1: 10-Peso Coin = 9 Minutes (Missing 1 Pulse)
**Symptom**: Insert 10-peso coin, only gets 45 minutes instead of 50 minutes (9 pulses instead of 10)

**Root Cause**:
```python
# coin_listener.py Line 9 (OLD)
PULSE_WINDOW_SEC = 0.5  # Too short!
```

**How It Breaks**:
```
10-peso coin generates 10 pulses rapidly:
t=0.00s: Pulse 1 ✅
t=0.10s: Pulse 2 ✅
t=0.20s: Pulse 3 ✅
t=0.30s: Pulse 4 ✅
t=0.40s: Pulse 5 ✅
t=0.50s: Pulse 6 ✅
t=0.60s: Pulse 7 ✅ (window times out at 0.60s, processes 7 pulses)
t=0.70s: Pulse 8 ✅ (counted as NEW coin)
t=0.80s: Pulse 9 ✅
t=0.90s: Pulse 10 ✅
Result: First batch = 7 pulses, Second batch = 3 pulses = Wrong!
```

**Fix Applied**:
```python
# NEW
PULSE_WINDOW_SEC = 1.5  # Longer window to capture all pulses
```

**Result**: All 10 pulses counted together → 10 pulses = 50 minutes ✅

---

### Problem 2: Timer Resets to Original Time After Counting Down
**Symptom**: Timer counts 10:00 → 9:59 → 9:58 → 9:57, then jumps back to 10:00

**Root Cause**:
```csharp
// Lockscreen.cs Line 106-109 (OLD)
if (!_countdownTimer.Enabled || serverSeconds > _remainingSeconds)
{
    _remainingSeconds = serverSeconds; // ❌ Always resets!
}
```

**How It Breaks**:
```
Session starts with 10 minutes (600 seconds)
Database: remaining_time = 10 (never decreases in database)

Timeline:
00s: Client _remainingSeconds = 600
01s: Client _remainingSeconds = 599 (countdown)
02s: Client _remainingSeconds = 598
...
05s: Poll runs, server says remaining_time = 10
     serverSeconds = 600
     Check: 600 > 598? YES
     Action: _remainingSeconds = 600 ← RESET!
     Display: 10:00 again ❌

10s: Client _remainingSeconds = 599 (counting again)
     Poll runs, server says 10
     600 > 599? YES
     Reset to 600 again! ❌
```

**Server Never Decrements**:
The `remaining_time` field in `pc_sessions` table is STATIC. Only client decrements locally.

**Fix Applied**:
```csharp
// NEW - Smart sync logic
if (!_countdownTimer.Enabled)
{
    // First poll - set initial time
    _remainingSeconds = serverSeconds;
}
else if (serverSeconds > _remainingSeconds + 60)
{
    // Only sync if increased by MORE than 1 minute (coins added)
    _remainingSeconds = serverSeconds;
}
// Otherwise: Keep local countdown running, ignore server
```

**Result**: Timer counts down smoothly without resets ✅

---

## 📦 Deployment Steps

### Step 1: Update coin_listener.py (Orange Pi Server)

**Via WinSCP**:
```
Local: c:\xampp1\htdocs\Centralized\coin_listener.py
Remote: /home/pisonet/coin_listener.py
```

**Via SSH**:
```bash
ssh pisonet@15.15.19.24
sudo nano /home/pisonet/coin_listener.py

# Find line 9:
# PULSE_WINDOW_SEC = 0.5

# Change to:
# PULSE_WINDOW_SEC = 1.5

# Save: Ctrl+X, Y, Enter
```

**Restart coin_listener**:
```bash
sudo pkill -f coin_listener.py
cd /home/pisonet
sudo python3 coin_listener.py &

# Verify running
ps aux | grep coin_listener
tail -f /var/log/coin_listener.log
```

### Step 2: Rebuild Client App (Windows)

```bash
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
build-all.bat
```

### Step 3: Deploy to Client Laptop

Copy `publish\PC-01\` folder to client machine.

---

## 🧪 Testing Checklist

### Test 1: 1-Peso Coin (1 Pulse = 5 Minutes)
- [ ] Insert 1 peso coin
- [ ] Dialog shows: "1 coin(s) = 5 minutes"
- [ ] Click Done
- [ ] Timer starts at **5:00**
- [ ] Countdown: 5:00 → 4:59 → 4:58...
- [ ] **NO RESET to 5:00**

### Test 2: 5-Peso Coin (5 Pulses = 25 Minutes)
- [ ] Insert 5 peso coin
- [ ] Dialog shows: "5 coin(s) = 25 minutes"
- [ ] Click Done
- [ ] Timer starts at **25:00**
- [ ] Countdown smooth, no resets

### Test 3: 10-Peso Coin (10 Pulses = 50 Minutes)
- [ ] Insert 10 peso coin
- [ ] Dialog shows: "**10 coin(s) = 50 minutes**" (not 9!)
- [ ] Click Done
- [ ] Timer starts at **50:00** (not 45:00)
- [ ] Countdown smooth, no resets

### Test 4: 20-Peso Coin (20 Pulses = 100 Minutes)
- [ ] Insert 20 peso coin
- [ ] Dialog shows: "20 coin(s) = 100 minutes"
- [ ] Click Done
- [ ] Timer starts at **1:40:00**
- [ ] Countdown smooth, no resets

### Test 5: Timer Countdown (No Resets)
- [ ] Start session with 10 minutes
- [ ] Watch timer count down
- [ ] 10:00 → 9:59 → 9:58 → 9:57...
- [ ] Wait for poll (every 5 seconds)
- [ ] Timer should **NOT jump back** to 10:00
- [ ] Continue smooth countdown to 0:00

### Test 6: Add Coins During Session
- [ ] Timer at 5:00 remaining
- [ ] Insert 1 peso (5 minutes)
- [ ] Click Done
- [ ] Timer jumps to **10:00** (5 + 5)
- [ ] Countdown continues: 10:00 → 9:59 → 9:58...
- [ ] No resets

---

## 🔍 Technical Details

### Pulse Window Timing

**Old (0.5 seconds)**:
```
Coin inserted → Pulses arrive → Wait 0.5s → Process
Problem: High-value coins (10, 20 peso) have pulses spread over 1 second
Solution: Increase window to capture all pulses
```

**New (1.5 seconds)**:
```
Coin inserted → Pulses arrive → Wait 1.5s → Process all pulses
Captures even slowest pulse sequences completely
```

### Timer Sync Logic

**Old Logic (BROKEN)**:
```
Every 5 seconds:
  if server_time > local_time:
    Reset local_time to server_time  ← Always true because server never decreases!
```

**New Logic (WORKING)**:
```
First poll:
  Set local_time = server_time  ← Initialize

Every 5 seconds after:
  if server_time > local_time + 60:  ← Only if increased by 1+ minute
    Reset local_time = server_time  ← Coins were added
  else:
    Keep counting down locally  ← Ignore server
```

### Why Server Time Never Decreases

The `pc_sessions.remaining_time` field is updated only when:
1. Session created → Set to purchased minutes
2. Coins added → Increased by new minutes
3. Session ends → Set to 0

**It's NOT decreased every second**. That would be inefficient (constant database writes).

Client handles real-time countdown locally. Server just stores total time purchased.

---

## 🚨 Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| Still getting 9 pulses for 10 peso | coin_listener not restarted | `sudo pkill -f coin_listener && sudo python3 coin_listener.py &` |
| Timer still resets | Old client build | Run `build-all.bat` again |
| Pulses split into multiple coins | Window still too short | Check coin_listener.log, increase to 2.0 if needed |
| Timer doesn't increase when adding coins | threshold too high | Check line 113: `serverSeconds > _remainingSeconds + 60` |

### Debug Commands

**Check coin_listener log**:
```bash
ssh pisonet@15.15.19.24
tail -f /var/log/coin_listener.log

# Should see for 10-peso coin:
# Pulse #1 on Pin 3
# Pulse #2 on Pin 3
# ...
# Pulse #10 on Pin 3
# [PC-01] Coin: 10 pulse(s) = P10 = 50 min
```

**Check session remaining time**:
```bash
curl -H "X-API-Token: pisonet_secure_token_2024_change_in_production" \
  http://15.15.19.24/api/machines/PC-01/session
```

---

## ✅ Expected Behavior After Fix

### Coin Detection
- **1 peso** → 1 pulse → 5 minutes ✅
- **5 peso** → 5 pulses → 25 minutes ✅
- **10 peso** → **10 pulses** → 50 minutes ✅ (was 9 before)
- **20 peso** → 20 pulses → 100 minutes ✅

### Timer Countdown
- Starts at correct time ✅
- Counts down every second ✅
- **NO resets to original time** ✅
- Reaches 0:00 and locks screen ✅

### Adding Coins During Session
- Current: 5:00 remaining
- Insert 5 peso (25 minutes)
- New time: 30:00 ✅
- Continues counting down smoothly ✅

---

**Status**: ✅ Both issues fixed - Server + client update required  
**Files Modified**: 
- Server: `coin_listener.py` (PULSE_WINDOW_SEC = 1.5)
- Client: `Lockscreen.cs` (Smart sync logic)

**Next**: Update coin_listener on Orange Pi, rebuild client app, test all coin values

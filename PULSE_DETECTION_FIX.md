# 🪙 PULSE DETECTION FIX - 10 Peso = 17 Pulses Issue

## 🔍 Problems Found

### Problem 1: 10 Peso Coin Reads as 17 Pulses
**Symptom**: Insert 10-peso coin, dialog shows "17 coins"

**Root Cause**: Debounce time too short (0.05 seconds = 50ms)

**How Coin Acceptor Works**:
```
Physical coin passes through acceptor
Each denomination generates specific number of pulses:
- 1 peso = 1 pulse
- 5 peso = 5 pulses
- 10 peso = 10 pulses
- 20 peso = 20 pulses

BUT: Each pulse has mechanical "bounce"
```

**What Bounce Looks Like**:
```
Perfect pulse (ideal):
HIGH ─────┐         ┌─────
          └─────────┘
          ^single LOW

Real pulse (with bounce):
HIGH ─────┐ ┐ ┐ ┐   ┌─────
          └─┘─┘─┘───┘
          ^1 ^2 ^3 = 3 pulses counted!
```

**With 0.05s Debounce**:
```
Time 0.00s: Real pulse 1 → LOW → Counted ✓
Time 0.03s: Bounce → LOW → Counted (50ms not passed yet) ✗
Time 0.06s: Bounce → LOW → Counted (50ms passed) ✓ WRONG!
Time 0.10s: Real pulse 2 → LOW → Counted ✓
...

10 real pulses + 7 bounce pulses = 17 total
```

**Fix**: Increase debounce to 0.15 seconds (150ms)
- Ignores bounces within 150ms of last pulse
- Only counts real pulses

---

### Problem 2: Coin Rates Wrong in COIN_MAP
**Symptom**: Even if pulse count correct, minutes wrong

**Old COIN_MAP (WRONG)**:
```python
COIN_MAP = {1:(1,5), 5:(5,25), 10:(10,50), 20:(20,100)}
```

**Database Rates (CORRECT)**:
```
coin_1_rate = 5
coin_5_rate = 30
coin_10_rate = 60
coin_20_rate = 120
```

**Mismatch**:
- 5 peso: Map says 25 min, DB says 30 min ❌
- 10 peso: Map says 50 min, DB says 60 min ❌
- 20 peso: Map says 100 min, DB says 120 min ❌

**Why This Happens**:
`load_rates()` function loads from database every 60 seconds, but initial COIN_MAP is hardcoded with old values.

**Fix**: Update hardcoded COIN_MAP to match database

---

## ✅ Fixes Applied

### Fix 1: Increase Debounce Time
```python
# OLD
DEBOUNCE_SEC = 0.05  # 50ms - too short!

# NEW
DEBOUNCE_SEC = 0.15  # 150ms - filters out bounces
```

### Fix 2: Correct COIN_MAP Default
```python
# OLD
COIN_MAP = {1:(1,5), 5:(5,25), 10:(10,50), 20:(20,100)}

# NEW
COIN_MAP = {1:(1,5), 5:(5,30), 10:(10,60), 20:(20,120)}
```

---

## 📦 Deployment

### PuTTY Commands

```bash
ssh richard@15.15.19.24

# Stop coin_listener
sudo pkill -f coin_listener

# Edit file
sudo nano /home/richard/coin_listener.py

# Find line 10:
# DEBOUNCE_SEC = 0.05
# Change to:
# DEBOUNCE_SEC = 0.15

# Find line 15:
# COIN_MAP = {1:(1,5), 5:(5,25), 10:(10,50), 20:(20,100)}
# Change to:
# COIN_MAP = {1:(1,5), 5:(5,30), 10:(10,60), 20:(20,120)}

# Save: Ctrl+X, Y, Enter

# Restart coin_listener
sudo python3 /home/richard/coin_listener.py &

# Verify
tail -f /var/log/coin_listener.log
```

### Or Use sed Commands (Automatic)

```bash
ssh richard@15.15.19.24

# Update debounce
sudo sed -i 's/DEBOUNCE_SEC     = 0.05/DEBOUNCE_SEC     = 0.15/' /home/richard/coin_listener.py

# Update coin map
sudo sed -i 's/COIN_MAP = {1:(1,5), 5:(5,25), 10:(10,50), 20:(20,100)}/COIN_MAP = {1:(1,5), 5:(5,30), 10:(10,60), 20:(20,120)}/' /home/richard/coin_listener.py

# Restart
sudo pkill -f coin_listener && sudo python3 /home/richard/coin_listener.py &
```

---

## 🧪 Testing

### Test 1: 1 Peso Coin
- [ ] Insert 1 peso coin
- [ ] Dialog shows: "**1 coin(s)**" (not 2 or 3)
- [ ] Shows: "5 minutes"
- [ ] Click Done → Timer: **5:00**

### Test 2: 5 Peso Coin
- [ ] Insert 5 peso coin
- [ ] Dialog shows: "**5 coin(s)**" (not 7 or 8)
- [ ] Shows: "30 minutes"
- [ ] Click Done → Timer: **30:00**

### Test 3: 10 Peso Coin (CRITICAL)
- [ ] Insert 10 peso coin
- [ ] Dialog shows: "**10 coin(s)**" (NOT 17!)
- [ ] Shows: "60 minutes"
- [ ] Click Done → Timer: **1:00:00** (60 minutes)

### Test 4: 20 Peso Coin
- [ ] Insert 20 peso coin
- [ ] Dialog shows: "**20 coin(s)**" (not 30+)
- [ ] Shows: "120 minutes"
- [ ] Click Done → Timer: **2:00:00** (120 minutes)

### Test 5: Multiple Coins
- [ ] Insert 1 peso + 1 peso
- [ ] Dialog shows: "**2 coin(s) = 10 minutes**"
- [ ] Not "3 coins" or "4 coins"

---

## 🔍 Technical Details

### Debounce Logic

**How It Works**:
```python
if last_state == 1 and current_state == 0:  # Falling edge detected
    if now - last_pulse > DEBOUNCE_SEC:     # Enough time passed?
        pulse_count += 1                     # Count it
        last_pulse = now                     # Update timestamp
```

**With 0.05s Debounce**:
```
t=0.00: Pulse → Count (pulse_count=1) ✓
t=0.03: Bounce → Skip (0.03 < 0.05) ✓
t=0.06: Bounce → Count (0.06 > 0.05) ✗ WRONG!
```

**With 0.15s Debounce**:
```
t=0.00: Pulse → Count (pulse_count=1) ✓
t=0.03: Bounce → Skip (0.03 < 0.15) ✓
t=0.06: Bounce → Skip (0.06 < 0.15) ✓
t=0.10: Bounce → Skip (0.10 < 0.15) ✓
t=0.20: Real pulse 2 → Count (0.20 > 0.15) ✓
```

### Pulse Window vs Debounce

**Two Different Timers**:

1. **DEBOUNCE_SEC = 0.15** - Minimum time between individual pulses
   - Filters out mechanical bounces
   - Prevents counting same pulse multiple times

2. **PULSE_WINDOW_SEC = 1.5** - Maximum time to wait for next pulse
   - Groups pulses into single coin
   - If no pulse for 1.5s, process the batch

**Example Timeline**:
```
Insert 10-peso coin:
t=0.00: Pulse 1 (count=1)
t=0.20: Pulse 2 (count=2) ← 0.20 > 0.15 debounce ✓
t=0.40: Pulse 3 (count=3)
t=0.60: Pulse 4 (count=4)
...
t=2.00: Pulse 10 (count=10)
t=3.50: No more pulses for 1.5s
        → process_pulse(10) → Send to API
```

---

## 🚨 Troubleshooting

| Issue | Cause | Check |
|-------|-------|-------|
| Still getting 17 pulses | coin_listener not restarted | `ps aux | grep coin_listener` |
| Getting 8-9 pulses for 10 peso | Debounce too high | Try 0.12s instead of 0.15s |
| Getting 11-12 pulses | Debounce too low | Try 0.18s instead of 0.15s |
| Minutes still wrong | COIN_MAP not updated | Check log: "Rates loaded" |

### Debug Commands

**Check current settings**:
```bash
ssh richard@15.15.19.24
grep DEBOUNCE /home/richard/coin_listener.py
grep COIN_MAP /home/richard/coin_listener.py
```

Should show:
```
DEBOUNCE_SEC     = 0.15
COIN_MAP = {1:(1,5), 5:(5,30), 10:(10,60), 20:(20,120)}
```

**Watch live pulse counting**:
```bash
tail -f /var/log/coin_listener.log
```

Insert 10-peso coin, should see:
```
Pulse #1 on Pin 3
Pulse #2 on Pin 3
Pulse #3 on Pin 3
...
Pulse #10 on Pin 3
[PC-01] Coin: 10 pulse(s) = P10 = 60 min
```

**If seeing bounces**:
```
Pulse #1 on Pin 3
Pulse #2 on Pin 3  ← 0.03s after #1 (bounce)
Pulse #3 on Pin 3  ← 0.06s after #1 (bounce)
Pulse #4 on Pin 3  ← 0.20s after #1 (real)
```
Increase debounce more (try 0.20s).

---

## 📊 Debounce Tuning Guide

### Too Short (< 0.10s)
**Symptoms**:
- Extra pulses counted
- 10 peso reads as 15-20
- 1 peso reads as 2-3

**Fix**: Increase debounce

### Too Long (> 0.25s)
**Symptoms**:
- Missing pulses
- 10 peso reads as 5-8
- 20 peso reads as 10-15

**Fix**: Decrease debounce

### Just Right (0.12-0.18s)
**Result**:
- 1 peso = 1 pulse ✓
- 5 peso = 5 pulses ✓
- 10 peso = 10 pulses ✓
- 20 peso = 20 pulses ✓

**Recommended**: Start with 0.15s, adjust if needed

---

## 🎯 Expected Behavior After Fix

### Pulse Counting
- **1 peso** → Exactly 1 pulse
- **5 peso** → Exactly 5 pulses
- **10 peso** → Exactly 10 pulses (NOT 17!)
- **20 peso** → Exactly 20 pulses

### Minutes Conversion
- **1 peso** → 1 pulse → 5 minutes
- **5 peso** → 5 pulses → 30 minutes
- **10 peso** → 10 pulses → 60 minutes
- **20 peso** → 20 pulses → 120 minutes

### Dialog Display
- Insert 10 peso → "10 coin(s) = 60 minutes"
- Insert 20 peso → "20 coin(s) = 120 minutes"
- Insert 1+5 peso → "6 coin(s) = 35 minutes" (5+30)

---

**Status**: ✅ Debounce increased + COIN_MAP corrected  
**Files Modified**: coin_listener.py (DEBOUNCE_SEC, COIN_MAP)  
**Next**: Update on Orange Pi, restart coin_listener, test all coin values

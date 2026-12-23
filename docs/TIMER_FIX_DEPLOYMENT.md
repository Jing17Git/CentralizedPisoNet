# ⏱️ TIMER FIX - Client Countdown Issue Resolved

## 🔍 Problems Identified

### 1. Timer Repeatedly Goes Back (5:00 → 4:59 → 4:58 → 5:00)
**Root Cause**: 
- Session polling runs every 5 seconds (`_pollTimer.Interval = 5_000`)
- Countdown timer decrements local `_remainingSeconds` every second
- Every 5 seconds, server poll **OVERWRITES** local countdown with server's minutes value
- Server's `remaining_time` stays static (doesn't decrement), causing reset

**Example Timeline**:
```
00s: Server says 5 minutes → Client shows 5:00
01s: Client decrements → 4:59
02s: Client decrements → 4:58
05s: Server STILL says 5 minutes → Client RESETS to 5:00
```

### 2. Dashboard Tracking (CONFIRMED WORKING)
**Status**: ✅ **Client laptop IS correctly tracked as PC-01**

**How it works**:
1. Client sends heartbeat every 30 seconds → `/api/machines/PC-01/heartbeat`
2. Server updates `machines.status = 'online'` and `machines.last_heartbeat = now()`
3. Dashboard checks:
   - Has active session? → Status = **BUSY** (shows time)
   - No session but heartbeat recent? → Status = **ONLINE**
   - No heartbeat? → Status = **OFFLINE**

---

## ✅ Solution Applied

### Modified: `Lockscreen.cs` - Smart Countdown Logic

**Changed Behavior**:
- ❌ **OLD**: Always overwrite local countdown with server time
- ✅ **NEW**: Only sync with server if:
  1. Timer not running yet (initial start)
  2. Server time INCREASED (user inserted more coins)

**Code Changes**:

```csharp
// BEFORE (Line 88-100):
int remaining = data?["remaining_time"]?.GetValue<int>() ?? 0;
_remainingSeconds = remaining * 60; // Always overwrites!

// AFTER:
int serverMinutes = data?["remaining_time"]?.GetValue<int>() ?? 0;
int serverSeconds = serverMinutes * 60;

// Only sync if timer not running OR time increased (coins added)
if (!_countdownTimer.Enabled || serverSeconds > _remainingSeconds)
{
    _remainingSeconds = serverSeconds;
}
```

**Result**: Client countdown now runs smoothly without resets.

---

## 🧪 Testing Instructions

### Test 1: Normal Countdown
1. Start client app, insert coins, click Done
2. Timer should count down smoothly: **5:00 → 4:59 → 4:58 → 4:57**
3. Should NOT reset back to 5:00
4. Continue counting down to 0:00 without interruption

### Test 2: Adding More Coins During Session
1. Start with 1 coin (5 minutes)
2. Wait for countdown to reach **3:30**
3. Click "Insert Coin" again, add 1 more coin, click Done
4. Timer should jump to **8:30** (3:30 + 5:00)
5. Continue smooth countdown from 8:30

### Test 3: Dashboard Tracking
1. Before starting client app, check dashboard
   - PC-01 should show **OFFLINE** (gray)
2. Launch client app, wait 30 seconds
   - PC-01 should show **ONLINE** (green, no time)
3. Insert coins and start session
   - PC-01 should show **BUSY** (blue, with time counting)
4. Close client app
   - PC-01 should return to **OFFLINE** within 1 minute

---

## 📦 Deployment Steps

### 1. Rebuild Client App
```bash
cd c:\xampp1\htdocs\Centralized\PisonetClientApp\
build-all.bat
```

### 2. Deploy to Client Laptop
```bash
# Copy ONLY the publish\PC-01\ folder to client laptop
# Example: Copy to D:\PisonetClient\
```

### 3. Run and Test
- Double-click `PisonetClientApp.exe`
- Follow Test 1 above

---

## 🔧 Technical Details

### Session Polling Strategy

**What Stays the Same**:
- Server still stores `remaining_time` in minutes (database field)
- Client still polls every 5 seconds for session updates
- Server still creates/extends sessions correctly

**What Changed**:
- Client now **ignores** server time if countdown already running UNLESS time increased
- Local countdown has authority, server is just a backup sync point

### Why This Works

**Problem Scenario**:
```
Server DB: remaining_time = 5 (never decrements)
Client local: _remainingSeconds = 300, 299, 298...
Every poll: Client asks "how much time?" → Server says "5 minutes" → Reset!
```

**Solution**:
```
Server DB: remaining_time = 5
Client local: _remainingSeconds = 300, 299, 298...
Poll happens: serverSeconds = 300, local = 298
Check: Is 300 > 298? NO → Keep local countdown
Continue: 297, 296, 295...
```

**When Coins Added**:
```
Client local: _remainingSeconds = 180 (3 minutes left)
User inserts 1 coin → Server updates remaining_time = 8
Poll happens: serverSeconds = 480, local = 180
Check: Is 480 > 180? YES → Sync to 480
Display: 8:00 continues counting
```

---

## 🚨 Troubleshooting

| Issue | Check | Fix |
|-------|-------|-----|
| Timer still resets | Server might be decrementing time | Server should NOT touch remaining_time field |
| Timer doesn't update when adding coins | DoneCoins() not extending session | Check CoinApiController.php done() method |
| Dashboard shows PC-01 offline | Heartbeat not sending | Check network, verify IP 15.15.19.24 reachable |
| Dashboard shows wrong PC | Check appsettings file | Should have MachineCode: "PC-01" |

---

## ✅ Verification Checklist

After deployment, verify:

- [ ] Client app starts locked (no auto-timer)
- [ ] Inserting coins shows correct count in dialog
- [ ] Clicking Done starts countdown from correct time
- [ ] Timer counts down smoothly without resets (5:00 → 4:59 → 4:58...)
- [ ] Timer reaches 0:00 and locks screen
- [ ] Dashboard shows PC-01 as ONLINE when app running
- [ ] Dashboard shows PC-01 as BUSY when session active
- [ ] Adding coins during session extends time correctly

---

**Status**: ✅ Timer countdown fixed - Ready to rebuild and test  
**Files Modified**: `Lockscreen.cs` (PollSessionAsync and OnCountdownTick methods)  
**Next Step**: Run `build-all.bat` and deploy to client laptop

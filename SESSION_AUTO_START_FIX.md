# 🔧 SESSION AUTO-START & COIN DETECTION FIX

## 🔍 Root Causes Identified

### Problem 1: App Opens with Time Already Running
**Cause**: Old "Active" session record left in database for PC-01  
When app loads, `PollSessionAsync()` finds this old session and immediately starts countdown.

### Problem 2: Coins Not Being Detected
**Cause**: Race condition between two timers  
- `_coinPollTimer` in Lockscreen (2 sec) auto-processes coins via `CheckPendingCoins()`
- `_updateTimer` in InsertCoinDialog (1 sec) displays pending coins
- Coins get processed by Lockscreen BEFORE user sees them in dialog

---

## ✅ Fixes Applied

### Fix 1: Clear Old Sessions on App Start
Added `ClearOldSessions()` method that runs BEFORE first session poll.

```csharp
private async Task ClearOldSessions()
{
    // Check if PC-01 has any active session
    var result = await ApiService.GetActiveSession();
    if (result?["success"]?.GetValue<bool>() == true)
    {
        // End it immediately
        var sessionId = result["data"]?["session_id"]?.GetValue<string>();
        if (sessionId != null)
            await ApiService.EndSession(sessionId);
    }
}
```

**Result**: Every time app starts, it clears leftover sessions → Always shows lockscreen.

### Fix 2: Disable Auto-Processing in Lockscreen
Disabled `CheckPendingCoins()` method - made it empty.

**Why**: Let InsertCoinDialog be the ONLY place that displays and waits for coins.

**Flow Now**:
1. User clicks "Insert Coin" → Dialog opens, coin slot opens
2. InsertCoinDialog polls for coins every 1 second and SHOWS count
3. User sees: "Coins detected: 1 coin(s) = 5 minutes"
4. User clicks DONE → Calls DoneCoins() to process
5. Session created, countdown starts

---

## 📦 Deployment

### Step 1: Rebuild Client
```bash
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
build-all.bat
```

### Step 2: Deploy to Client Laptop
Copy `publish\PC-01\` folder to client machine.

### Step 3: Clean Database (Optional)
If you want to manually clean old sessions:

**Option A - Via phpMyAdmin**:
```sql
UPDATE pc_sessions 
SET status = 'Ended', end_time = NOW() 
WHERE pc_unit_number = '1' AND status = 'Active';
```

**Option B - Let App Handle It**:
Just run the app - it will auto-clean on startup.

---

## 🧪 Testing Checklist

### Test 1: Fresh Start (No Old Sessions)
- [ ] Close any running client app
- [ ] Start app
- [ ] Should show **LOCKSCREEN** (not timer)
- [ ] Should display "PC-01" label
- [ ] Should NOT auto-start countdown

### Test 2: Insert Coins
- [ ] Click "Insert Coin" button
- [ ] Dialog opens with title "Waiting for coins - Insert coin into slot"
- [ ] Insert 1 physical coin
- [ ] Dialog updates to "Coins detected: 1 coin(s) = 5 minutes"
- [ ] Coin count shows: **1**
- [ ] Click **DONE**
- [ ] Countdown starts: **5:00**

### Test 3: Add More Coins During Session
- [ ] Timer running (e.g., showing 3:30 remaining)
- [ ] Click "Insert Coin" (should still be accessible somehow - check UI)
- [ ] Insert 1 more coin
- [ ] Dialog shows "1 coin(s) = 5 minutes"
- [ ] Click DONE
- [ ] Timer jumps to **8:30** (3:30 + 5:00)

### Test 4: Countdown Behavior
- [ ] Timer counts: 5:00 → 4:59 → 4:58 → 4:57
- [ ] No resets to 5:00
- [ ] Smooth countdown to 0:00
- [ ] At 0:00, screen locks automatically

### Test 5: Restart After Session
- [ ] Timer reaches 0:00 and locks
- [ ] Close app completely
- [ ] Restart app
- [ ] Should show **LOCKSCREEN** (old session cleared)

---

## 🚨 Troubleshooting

| Issue | Check | Solution |
|-------|-------|----------|
| App still auto-starts timer | Old session not cleared | Run SQL: `UPDATE pc_sessions SET status='Ended' WHERE pc_unit_number='1'` |
| Coins not detected | coin_listener.py not running | SSH to Orange Pi, run: `python3 coin_listener.py` |
| Coins detected but not displayed | InsertCoinDialog timer not working | Check server responds to `/api/machines/PC-01/coins/pending` |
| DONE button does nothing | DoneCoins() API failing | Check `/api/machines/PC-01/coins/done` endpoint |
| Slot doesn't open | CoinTestController issue | Check `/coin-test/open-slot/PC-01` endpoint |

---

## 🔍 How to Debug

### Check if Session Exists
**Via Browser**:
```
http://15.15.19.24/sessions
```
Look for PC-01 with status "Active"

**Via API**:
```bash
curl -H "X-API-Token: pisonet_secure_token_2024_change_in_production" \
  http://15.15.19.24/api/machines/PC-01/session
```

### Check Pending Coins
```bash
curl -H "X-API-Token: pisonet_secure_token_2024_change_in_production" \
  http://15.15.19.24/api/machines/PC-01/coins/pending
```

Should return:
```json
{
  "success": true,
  "pending": {
    "coins": 0,
    "minutes": 0,
    "amount": 0
  },
  "slot_enabled": false
}
```

---

## ✅ Expected Behavior Summary

**App Startup**:
1. App loads → Clears old sessions
2. Shows lockscreen with "Insert Coin" button
3. No timer running

**Coin Insertion**:
1. User clicks "Insert Coin" → Slot opens
2. User inserts coins → Dialog shows count in real-time
3. User clicks DONE → Session starts, timer counts down
4. Slot closes

**Session Running**:
1. Timer counts down smoothly (no resets)
2. When reaches 0:00 → Screen locks
3. Session marked "Ended" in database

**App Restart**:
1. App clears any leftover sessions
2. Shows lockscreen
3. Ready for new session

---

**Status**: ✅ Fixes applied - Rebuild required  
**Files Modified**: `Lockscreen.cs` (ClearOldSessions + CheckPendingCoins disabled)  
**Next**: Run `build-all.bat` and test on client laptop

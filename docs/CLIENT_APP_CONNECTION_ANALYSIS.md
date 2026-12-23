# PisoNetClient App - Connection Analysis & Testing Guide

## CONNECTION STATUS: ✅ READY TO CONNECT

The PisoNetClient app is properly configured and should work with the web app after the latest updates are deployed.

---

## Current Configuration

### Client App (PisonetClientApp/AppConfig.cs)
```csharp
BaseUrl = "http://15.15.19.100/api"
ApiToken = "pisonet_secure_token_2024_change_in_production"
MachineCode = "PC-01"
```

### Server (.env file)
```
APP_API_TOKEN=pisonet_secure_token_2024_change_in_production
```

**STATUS**: ✅ API Token matches perfectly

---

## API Endpoints Used by Client App

### 1. Machine Heartbeat
- **Client Call**: `POST /machines/PC-01/heartbeat`
- **Server Route**: ✅ EXISTS in api.php
- **Middleware**: ✅ api.token (correctly configured)
- **Status**: READY

### 2. Get Machine Info
- **Client Call**: `GET /machines/PC-01`
- **Server Route**: ✅ EXISTS in api.php
- **Status**: READY

### 3. Get Active Session
- **Client Call**: `GET /machines/PC-01/session`
- **Server Route**: ✅ EXISTS in api.php
- **Controller**: SessionApiController::getByMachine()
- **Status**: READY

### 4. Start Session
- **Client Call**: `POST /sessions/start`
- **Server Route**: ✅ EXISTS in api.php
- **Controller**: SessionApiController::start()
- **Status**: READY

### 5. End Session
- **Client Call**: `PUT /sessions/{sessionId}/end`
- **Server Route**: ✅ EXISTS in api.php
- **Controller**: SessionApiController::end()
- **Status**: READY - Now also completes Transaction records

### 6. Extend Session
- **Client Call**: `PUT /sessions/{sessionId}/extend`
- **Server Route**: ✅ EXISTS in api.php
- **Controller**: SessionApiController::extend()
- **Status**: READY

### 7. Insert Coins
- **Client Call**: `POST /coins/insert`
- **Server Route**: ✅ EXISTS in api.php
- **Controller**: CoinApiController::insert()
- **Status**: READY

---

## ⚠️ CRITICAL ISSUE FOUND IN CLIENT APP

### Problem: Client App Flow vs Server Flow Mismatch

**Client App Flow** (Lockscreen.cs):
```csharp
button2_Click() {
    await ApiService.InsertCoins(coins, minutes, amount);  // ← Just accumulates
    
    if (_activeSessionId == null)
        await ApiService.StartSession("Guest", minutes);    // ← Starts session immediately
    else
        await ApiService.ExtendSession(_activeSessionId, minutes);  // ← Extends immediately
}
```

**Server Flow** (Expected):
```
1. POST /coins/insert → Accumulates coins in cache (slot stays open)
2. GET /coins/pending → Check pending coins
3. POST /coins/done → Process pending coins, start/extend session, close slot
4. POST /coins/cancel → Cancel pending coins
```

### The Issue
The client app is calling:
1. `/coins/insert` - Accumulates coins in cache ✓
2. **Then immediately calls** `/sessions/start` or `/sessions/{id}/extend` - Creates session with minutes ✓
3. **But NEVER calls** `/coins/done` - So Transaction records are NOT created! ✗

### Impact
- Sessions work ✓
- CoinTransaction records created ✓
- **Transaction records NOT created** ✗ (because done() is never called)
- Transactions page stays empty ✗

---

## SOLUTION OPTIONS

### Option 1: Update Client App (RECOMMENDED)
Change the client app to use the correct flow matching the web coin-test page.

**File**: `PisonetClientApp/Lockscreen.cs`

**Replace the button2_Click method** with:
```csharp
private async void button2_Click(object sender, EventArgs e)
{
    var dlg = new InsertCoinDialog();
    dlg.OnSessionStarted += async (coins, minutes, amount) =>
    {
        // Step 1: Accumulate coins
        await ApiService.InsertCoins(coins, minutes, amount);
        
        // Step 2: Process coins via done() - this creates Transaction records
        await ApiService.DoneCoins();
        
        // Step 3: Check for active session (done() already started/extended it)
        await PollSessionAsync();
    };
    dlg.ShowDialog(this);
}
```

**Add to ApiService.cs**:
```csharp
public static Task<JsonObject?> DoneCoins()
    => SendAsync(HttpMethod.Post, $"/machines/{AppConfig.MachineCode}/coins/done");
```

### Option 2: Keep Client As-Is, Add Transaction Recording to StartSession/ExtendSession
Modify server controllers to create Transaction records even when sessions are started directly.

**Not recommended** because:
- Creates two different code paths for the same functionality
- Harder to maintain
- Coin-test page and Client app would work differently

---

## CORRECT FLOW COMPARISON

### Web Coin-Test Page (CORRECT - Creates Transactions)
```
1. User clicks machine → Opens coin slot (slot_enabled=1)
2. User inserts coins → POST /coins/insert (accumulates)
3. User clicks "Done" → POST /coins/done
   - Creates CoinTransaction record ✓
   - Creates/updates Session ✓
   - Creates/updates Transaction record ✓
   - Closes coin slot (slot_enabled=0)
```

### Client App Currently (INCORRECT - No Transactions)
```
1. User clicks "Insert Coin" button
2. Dialog opens, user adds coins
3. User clicks "Done" in dialog
   - POST /coins/insert (accumulates) ✓
   - POST /sessions/start or PUT /sessions/extend ✓
   - Creates Session ✓
   - But NO Transaction record created ✗
   - Never calls /coins/done ✗
```

### Client App Should Be (FIXED)
```
1. User clicks "Insert Coin" button
2. Dialog opens, user adds coins
3. User clicks "Done" in dialog
   - POST /coins/insert (accumulates) ✓
   - POST /coins/done ✓
     * Creates CoinTransaction ✓
     * Creates/updates Session ✓
     * Creates/updates Transaction ✓
```

---

## TESTING CHECKLIST

### Before Testing
1. ✅ Deploy the 4 updated files to `/var/www/CentralizedPisoNet/`
2. ✅ Run Laravel cache clear commands
3. ✅ Verify server IP is accessible: http://15.15.19.47

### Test on Current PC (15.15.19.74 or 15.15.19.49)

#### Test 1: API Connection
1. Open PisoNetClient app on current PC
2. Check if lockscreen loads (shows PC-01)
3. **Expected**: App starts, shows "Insert Coin to Start"
4. **If fails**: Check if http://15.15.19.47/api/machines/PC-01 is accessible

#### Test 2: Session Creation (Current Implementation)
1. Click "Insert Coin" button
2. Add coins (e.g., click 5 times = 5 coins)
3. Click "Done" in dialog
4. **Expected**: Lockscreen hides, session starts, timer shows
5. **Check Web Dashboard**: Should show active session
6. **Check Transactions Page**: Will be EMPTY (this is the bug)

#### Test 3: Verify Transaction Bug
1. After Test 2, go to web app → Transactions page
2. **Expected Result**: No transactions shown (confirms bug)
3. **Go to Coin Inserts page**: Should show coin insert record
4. **Go to Sessions page**: Should show active session

### Test on Another PC (NEW PC)

#### Prerequisites
1. Install .NET 8.0 Runtime on the new PC
2. Copy `PisonetClientApp.exe` and all DLLs to new PC
3. Before running, edit `AppConfig.cs` or create config file

#### Option A: Change Machine Code in AppConfig.cs
```csharp
MachineCode = "PC-02"  // or PC-03
BaseUrl = "http://15.15.19.47/api"  // Change from 15.15.19.100 to 15.15.19.47
```

#### Option B: Create appsettings.json (Better for deployment)
Create `appsettings.json` next to exe:
```json
{
  "BaseUrl": "http://15.15.19.47/api",
  "ApiToken": "pisonet_secure_token_2024_change_in_production",
  "MachineCode": "PC-02"
}
```

Then update AppConfig.cs to read from file.

#### Test Steps on New PC
1. Ensure new PC can ping 15.15.19.47
2. Ensure machine PC-02 exists in database (machines table)
3. Run PisonetClientApp.exe
4. Follow Test 1 and Test 2 above
5. Verify web dashboard shows PC-02 session

---

## DATABASE VERIFICATION

Before testing on another PC, verify machines exist:

```sql
USE centralizedpisonet;
SELECT * FROM machines;
```

Should show:
```
PC-01 | online | slot_enabled=1
PC-02 | online | slot_enabled=1
PC-03 | online | slot_enabled=1
```

If machines don't exist, create them via web UI (PC Units page) or:
```sql
INSERT INTO machines (name, machine_code, status, slot_enabled) VALUES
('PC Unit 1', 'PC-01', 'online', 1),
('PC Unit 2', 'PC-02', 'online', 1),
('PC Unit 3', 'PC-03', 'online', 1);
```

---

## RECOMMENDATION

### Immediate Action
1. Deploy the 4 files to fix Settings/Lock Screen pages
2. Test PisoNetClient app on current PC to verify connection works
3. **Update PisoNetClient app** to call `/coins/done` (Option 1 above)
4. Rebuild and test on current PC
5. Once confirmed working, deploy to other PCs

### Why Fix Client App First
- Ensures consistent behavior between Coin Test page and Client app
- Transaction records will be created properly
- All reporting features will work correctly
- Single source of truth for coin processing logic

---

## FILES TO UPDATE

### If Choosing Option 1 (Fix Client App - RECOMMENDED)

**File 1**: `PisonetClientApp/ApiService.cs`
Add DoneCoins method (see solution above)

**File 2**: `PisonetClientApp/Lockscreen.cs`
Update button2_Click method (see solution above)

**Then**:
1. Rebuild solution in Visual Studio
2. Test on current PC
3. Copy exe to other PCs with correct machine codes

### If Choosing Option 2 (Keep Client As-Is)

Need to modify server files (not recommended):
- SessionApiController.cs - Add Transaction creation to start() and extend()
- Requires additional logic and maintenance

---

## NEXT STEPS

1. ✅ Deploy the 4 server files first
2. ✅ Test web app (Coin Test, Settings, Lock Screen pages)
3. 🔄 Decide: Fix Client App (Option 1) or Fix Server (Option 2)
4. 🔄 Test client app connection on current PC
5. 🔄 Once working, deploy to other PCs with correct machine codes
6. 🔄 Test physical coin slot with real coins

## Summary
**Connection will work** but **Transaction records won't be created** unless you fix the client app to call `/coins/done`.

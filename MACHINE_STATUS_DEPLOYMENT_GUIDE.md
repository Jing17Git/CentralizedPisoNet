# Machine Status & Heartbeat System - Complete Guide

## Overview
This system makes the dashboard show real-time PC status (Online/Busy/Offline) when client apps are running.

---

## How It Works

### Client App Side
- **Heartbeat**: Client app sends ping to `/api/machines/{machineCode}/heartbeat` every 10 seconds
- **Marks Online**: When client app starts → machine status = "online"
- **Marks Offline**: When client app closes → after 30 seconds, marked "offline" automatically

### Server Side  
- **Dashboard checks machines table**: Shows status from `machines` table
- **Active sessions = Busy**: If session exists → status = "busy"
- **Recent heartbeat = Online**: Heartbeat < 30s ago → status = "online"  
- **No heartbeat = Offline**: No heartbeat for 30s+ → status = "offline"

---

## Server Deployment

### Step 1: Upload Files via PuTTY

```bash
# 1. Upload migration file
cat > /home/richard/CentralizedPisoNet/database/migrations/2026_06_08_000001_add_last_heartbeat_to_machines_table.php << 'EOF'
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('machines', function (Blueprint $table) {
            $table->timestamp('last_heartbeat')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('machines', function (Blueprint $table) {
            $table->dropColumn('last_heartbeat');
        });
    }
};
EOF

# 2. Run migration
cd /home/richard/CentralizedPisoNet
php artisan migrate

# 3. Update MachineApiController
cat > /home/richard/CentralizedPisoNet/app/Http/Controllers/Api/MachineApiController.php << 'MACHINEAPI_EOF'
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Machine;
use Illuminate\Http\Request;

class MachineApiController extends Controller
{
    public function index()
    {
        $machines = Machine::all();
        
        return response()->json([
            'success' => true,
            'data' => $machines,
            'count' => $machines->count()
        ]);
    }
    
    public function show($machineCode)
    {
        $machine = Machine::where('machine_code', $machineCode)->first();
        
        if (!$machine) {
            return response()->json([
                'success' => false,
                'message' => 'Machine not found'
            ], 404);
        }
        
        return response()->json([
            'success' => true,
            'data' => $machine
        ]);
    }
    
    public function updateStatus(Request $request, $machineCode)
    {
        $machine = Machine::where('machine_code', $machineCode)->first();
        
        if (!$machine) {
            return response()->json([
                'success' => false,
                'message' => 'Machine not found'
            ], 404);
        }
        
        $validated = $request->validate([
            'status' => 'required|in:online,offline,maintenance'
        ]);
        
        $machine->update(['status' => $validated['status']]);
        
        return response()->json([
            'success' => true,
            'message' => 'Machine status updated successfully',
            'data' => $machine
        ]);
    }
    
    public function heartbeat(Request $request, $machineCode)
    {
        $machine = Machine::where('machine_code', $machineCode)->first();
        
        if (!$machine) {
            return response()->json([
                'success' => false,
                'message' => 'Machine not found'
            ], 404);
        }
        
        $machine->update([
            'status' => 'online',
            'last_heartbeat' => now(),
            'updated_at' => now()
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Heartbeat received',
            'timestamp' => now()->toIso8601String()
        ]);
    }
}
MACHINEAPI_EOF

# 4. Verify files
echo "✅ Migration created"
ls -lh /home/richard/CentralizedPisoNet/database/migrations/2026_06_08_000001_add_last_heartbeat_to_machines_table.php

echo "✅ MachineApiController updated"
ls -lh /home/richard/CentralizedPisoNet/app/Http/Controllers/Api/MachineApiController.php
```

### Step 2: Upload DashboardController

Already done in previous update - it now uses `machines` table instead of `pc_units` table.

---

## Client App Updates

### Option 1: Add to Existing Client App

Add these changes to your C# client app:

**1. Update ApiService.cs** - Add heartbeat method:
```csharp
public async Task<bool> SendHeartbeat()
{
    try
    {
        var url = $"{ApiBaseUrl}/machines/{MachineCode}/heartbeat";
        var response = await _httpClient.PostAsync(url, null);
        return response.IsSuccessStatusCode;
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Heartbeat failed: {ex.Message}");
        return false;
    }
}
```

**2. Update MainForm.cs** - Add heartbeat timer:
```csharp
private System.Threading.Timer _heartbeatTimer;

// In Form_Load or constructor
private void StartHeartbeat()
{
    _heartbeatTimer = new System.Threading.Timer(async (state) =>
    {
        await ApiService.SendHeartbeat();
    }, null, TimeSpan.Zero, TimeSpan.FromSeconds(10)); // Ping every 10 seconds
}

// In Form_Closing event
protected override void OnFormClosing(FormClosingEventArgs e)
{
    base.OnFormClosing(e);
    _heartbeatTimer?.Dispose();
}
```

**3. Rebuild and Deploy**:
- Open Visual Studio
- Rebuild solution
- Copy .exe to all client PCs

### Option 2: Quick Test Without Client App

Test the system manually via PuTTY:

```bash
# Insert test heartbeat for PC-01
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
UPDATE machines SET status='online', last_heartbeat=NOW() WHERE machine_code='PC-01';
SQL

# Check result
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT machine_code, status, last_heartbeat FROM machines;"
```

Then refresh dashboard - PC-01 should show as "Online".

---

## Testing Steps

### Test 1: Machine Shows Online
1. Run client app on PC-01
2. Open dashboard: `http://15.15.19.24/dashboard`
3. Should see: **PC-01: Online** (green badge)

### Test 2: Machine Shows Busy
1. Insert coins via Coin Test
2. Click "Done" to start session
3. Dashboard updates: **PC-01: Busy** (yellow badge)
4. Shows elapsed time: "5:00" (5 minutes elapsed)

### Test 3: Machine Goes Offline
1. Close client app on PC-01
2. Wait 30 seconds
3. Dashboard updates: **PC-01: Offline** (red badge)

### Test 4: Multiple Machines
1. Run client app on PC-01, PC-02, PC-03
2. Dashboard shows all as "Online"
3. Start session on PC-02
4. Dashboard shows:
   - PC-01: Online
   - PC-02: Busy
   - PC-03: Online

---

## Troubleshooting

### Dashboard Shows All Offline
**Cause**: Client app not sending heartbeat  
**Fix**: 
1. Check if heartbeat code added to client app
2. Check API token in client app matches server
3. Test manually: `curl -X POST http://127.0.0.1/api/machines/PC-01/heartbeat -H "Authorization: Bearer test-token-12345"`

### Dashboard Shows Wrong Status
**Cause**: Session not updating or heartbeat delayed  
**Fix**:
1. Check sessions table: `mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM sessions WHERE status='Active';"`
2. Check machines table: `mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM machines;"`
3. Clear Laravel cache: `php artisan cache:clear`

### Migration Fails
**Cause**: Column already exists  
**Fix**: Skip migration if column exists:
```bash
# Check if column exists
mysql -u pisonet -ppisonet123 centralizedpisonet -e "DESCRIBE machines;"

# If last_heartbeat exists, skip migration
# Otherwise run: php artisan migrate
```

---

## Files Modified

### Server Files (3 files)
1. ✅ `database/migrations/2026_06_08_000001_add_last_heartbeat_to_machines_table.php` - NEW
2. ✅ `app/Http/Controllers/Api/MachineApiController.php` - UPDATED
3. ✅ `app/Http/Controllers/DashboardController.php` - UPDATED (already done)

### Client Files (2 files)
1. ⚠️ `ApiService.cs` - Add SendHeartbeat method
2. ⚠️ `MainForm.cs` - Add heartbeat timer

---

## Status

- ✅ Server code updated
- ✅ Database migration ready
- ✅ Dashboard uses machines table
- ⚠️ Client app needs heartbeat code
- ⚠️ Needs testing with actual client app

**Next Step**: Add heartbeat code to client app and rebuild.

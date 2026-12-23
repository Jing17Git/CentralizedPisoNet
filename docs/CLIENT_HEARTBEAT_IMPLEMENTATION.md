# Client App Heartbeat Implementation

## Problem
Dashboard doesn't show PC status because:
1. Client app doesn't send heartbeat to server
2. Dashboard uses `pc_units` table, but coin system uses `machines` table
3. No sync between active sessions and machine status

## Solution

### 1. Add Heartbeat to Client App

The client app needs to ping the server every 10 seconds to mark the machine as "online".

**Add to ApiService.cs**:
```csharp
public async Task<bool> SendHeartbeat()
{
    try
    {
        var url = $"{ApiBaseUrl}/machines/{MachineCode}/heartbeat";
        var response = await _httpClient.PostAsync(url, null);
        return response.IsSuccessStatusCode;
    }
    catch
    {
        return false;
    }
}
```

**Add to MainForm.cs** (or wherever your main app logic is):
```csharp
private System.Threading.Timer _heartbeatTimer;

// In Form_Load or initialization
private void StartHeartbeat()
{
    _heartbeatTimer = new System.Threading.Timer(async (state) =>
    {
        await ApiService.SendHeartbeat();
    }, null, TimeSpan.Zero, TimeSpan.FromSeconds(10));
}

// In Form_Closing
private void StopHeartbeat()
{
    _heartbeatTimer?.Dispose();
}
```

### 2. Update Dashboard to Use Machines Table

The dashboard should check:
- Active sessions from `sessions` table
- Machine heartbeat from `machines` table  
- Combine both to show accurate status

### 3. Machine Status Logic

**Status Rules**:
- **BUSY** = Has active session (from `sessions` table)
- **ONLINE** = Heartbeat received in last 30 seconds, no active session
- **OFFLINE** = No heartbeat in last 30 seconds

### 4. Auto-Offline Inactive Machines

Add a Laravel command to mark machines offline if no heartbeat received:

```php
// In MachineApiController.php
public function heartbeat(Request $request, $machineCode)
{
    $machine = Machine::where('machine_code', $machineCode)->first();
    
    if (!$machine) {
        return response()->json(['success' => false, 'message' => 'Machine not found'], 404);
    }
    
    $machine->update([
        'status' => 'online',
        'last_heartbeat' => now()
    ]);
    
    return response()->json(['success' => true, 'timestamp' => now()]);
}
```

### 5. Migration to Add last_heartbeat Column

```bash
# In PuTTY
cd /home/richard/CentralizedPisoNet
php artisan make:migration add_last_heartbeat_to_machines_table
```

```php
// In migration file
public function up(): void
{
    Schema::table('machines', function (Blueprint $table) {
        $table->timestamp('last_heartbeat')->nullable()->after('status');
    });
}
```

```bash
php artisan migrate
```

## Testing

1. Deploy updated client app with heartbeat
2. Run client app on PC-01
3. Check dashboard - should show PC-01 as ONLINE
4. Insert coin and start session - should show PC-01 as BUSY
5. End session - should show PC-01 as ONLINE again
6. Close client app - after 30 seconds should show OFFLINE

## Files to Update

**Server Side**:
- `app/Http/Controllers/Api/MachineApiController.php` - Add last_heartbeat update
- `app/Http/Controllers/DashboardController.php` - Use machines table
- Migration to add `last_heartbeat` column

**Client Side**:
- `ApiService.cs` - Add SendHeartbeat method
- `MainForm.cs` - Add heartbeat timer
- `Program.cs` - Ensure heartbeat stops on exit

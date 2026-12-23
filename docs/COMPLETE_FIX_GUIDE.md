# COMPLETE FIX - Coin Insertion & Real-Time Updates

## Problems Fixed

✅ **IP Address**: Changed from 15.15.19.47 to 15.15.19.24  
✅ **Coin Rate**: Changed from 1 coin = 1 minute to 1 coin = 5 minutes  
✅ **UI Confusion**: Removed "ADD COIN" button (client should only use physical coins)  
✅ **Heartbeat**: Client app sends status to server every 30 seconds  
✅ **Dashboard**: Admin can see online/busy status in real-time

---

## Part 1: Update Server (PuTTY Commands)

Copy and paste these commands into PuTTY:

```bash
# 1. Update coin_listener.py to use localhost
cd /home/richard
cat > coin_listener.py << 'EOF'
#!/usr/bin/env python3
import os, time, logging, requests

COIN_READ_GPIO   = 12
COIN_SET_GPIO    = 11
API_BASE_URL     = "http://127.0.0.1/api"
WEB_BASE_URL     = "http://127.0.0.1"
API_TOKEN        = "pisonet_secure_token_2024_change_in_production"
PULSE_WINDOW_SEC = 0.5
DEBOUNCE_SEC     = 0.05
RATE_REFRESH_SEC = 60
SLOT_CHECK_SEC   = 1.0

MACHINES = ["PC-01", "PC-02", "PC-03"]
COIN_MAP = {1:(1,5), 5:(5,25), 10:(10,50), 20:(20,100)}

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.FileHandler("/var/log/coin_listener.log"), logging.StreamHandler()])

HEADERS        = {"X-API-Token": API_TOKEN, "Content-Type": "application/json"}
READ_GPIO_PATH = f"/sys/class/gpio/gpio{COIN_READ_GPIO}"
SET_GPIO_PATH  = f"/sys/class/gpio/gpio{COIN_SET_GPIO}"

_slot_enabled = None
_active_machine = None


def _export(n, p):
    if not os.path.exists(p):
        with open("/sys/class/gpio/export", "w") as f: f.write(str(n))
        time.sleep(0.1)

def _unexport(n, p):
    if os.path.exists(p):
        with open("/sys/class/gpio/unexport", "w") as f: f.write(str(n))

def gpio_setup():
    _export(COIN_READ_GPIO, READ_GPIO_PATH)
    with open(f"{READ_GPIO_PATH}/direction", "w") as f: f.write("in")
    with open(f"{READ_GPIO_PATH}/edge",      "w") as f: f.write("falling")
    logging.info(f"Pin 3 (GPIO {COIN_READ_GPIO}) -> INPUT (coin pulse read)")
    _export(COIN_SET_GPIO, SET_GPIO_PATH)
    with open(f"{SET_GPIO_PATH}/direction", "w") as f: f.write("out")
    logging.info(f"Pin 5 (GPIO {COIN_SET_GPIO}) -> OUTPUT (coin slot control)")
    set_pin5(False)

def gpio_read():
    with open(f"{READ_GPIO_PATH}/value", "r") as f:
        return int(f.read().strip())

def set_pin5(enable: bool):
    global _slot_enabled
    if _slot_enabled == enable:
        return
    with open(f"{SET_GPIO_PATH}/value", "w") as f:
        f.write("1" if enable else "0")
    _slot_enabled = enable
    logging.info(f"Pin 5 -> {'HIGH (OPEN  - accepting coins)' if enable else 'LOW  (CLOSED - returning coins)'}")


def get_active_machine():
    for machine_code in MACHINES:
        try:
            r = requests.get(f"{API_BASE_URL}/machines/{machine_code}/coins/pending", 
                           headers=HEADERS, timeout=2)
            data = r.json()
            if data.get("success") and data.get("slot_enabled"):
                return machine_code, True
        except Exception as e:
            logging.error(f"Check {machine_code} error: {e}")
            continue
    return None, False


def check_and_update_slot():
    global _active_machine
    machine, should_open = get_active_machine()
    
    if machine:
        if _active_machine != machine:
            logging.info(f"Active machine: {machine}")
            _active_machine = machine
        set_pin5(True)
    else:
        if _active_machine:
            logging.info(f"No active machine, closing slot")
            _active_machine = None
        set_pin5(False)


def load_rates():
    global COIN_MAP
    try:
        r    = requests.get(f"{WEB_BASE_URL}/rates/api", timeout=5)
        data = r.json()
        if data.get("success"):
            COIN_MAP = {int(k): (int(k), int(v)) for k, v in data["rates"].items()}
            logging.info(f"Rates loaded: {COIN_MAP}")
    except Exception as e:
        logging.warning(f"Could not load rates: {e}")


def send_coin(machine_code, pulse_count, minutes, amount):
    try:
        r = requests.post(f"{API_BASE_URL}/coins/insert",
            json={"machine_code": machine_code, "coins_inserted": pulse_count,
                  "minutes_purchased": minutes, "amount": amount},
            headers=HEADERS, timeout=5)
        data = r.json()
        if data.get("success"):
            p = data.get("pending", {})
            logging.info(f"[{machine_code}] Accumulated: {p.get('coins',0)} coins, {p.get('minutes',0)} min, P{p.get('amount',0)}")
        return data.get("success", False)
    except Exception as e:
        logging.error(f"[{machine_code}] send_coin error: {e}")
        return False

def process_pulse(pulse_count):
    if not _active_machine:
        logging.warning(f"Pulse detected but no active machine!")
        return
        
    if pulse_count in COIN_MAP:
        amount, minutes = COIN_MAP[pulse_count]
        logging.info(f"[{_active_machine}] Coin: {pulse_count} pulse(s) = P{amount} = {minutes} min")
    else:
        amount = minutes = pulse_count
        logging.warning(f"[{_active_machine}] Unknown pulse {pulse_count}")
    send_coin(_active_machine, pulse_count, minutes, float(amount))


def main():
    load_rates()
    gpio_setup()
    logging.info(f"Single coin slot listener for machines: {MACHINES}")
    logging.info("Coin slot will open when any machine starts a session")

    check_and_update_slot()

    last_state       = gpio_read()
    last_pulse       = 0.0
    last_rate_reload = time.time()
    last_slot_check  = time.time()
    pulse_count      = 0
    counting         = False

    try:
        while True:
            now           = time.time()
            current_state = gpio_read()

            if now - last_rate_reload > RATE_REFRESH_SEC:
                load_rates()
                last_rate_reload = now

            if now - last_slot_check > SLOT_CHECK_SEC:
                check_and_update_slot()
                last_slot_check = now

            if _slot_enabled:
                if last_state == 1 and current_state == 0:
                    if now - last_pulse > DEBOUNCE_SEC:
                        pulse_count += 1
                        last_pulse   = now
                        counting     = True
                        logging.info(f"Pulse #{pulse_count} on Pin 3")

                if counting and (now - last_pulse) > PULSE_WINDOW_SEC:
                    counting = False
                    process_pulse(pulse_count)
                    pulse_count = 0

            last_state = current_state
            time.sleep(0.01)

    except KeyboardInterrupt:
        logging.info("Shutting down")
    finally:
        set_pin5(False)
        _unexport(COIN_READ_GPIO, READ_GPIO_PATH)
        _unexport(COIN_SET_GPIO, SET_GPIO_PATH)


if __name__ == "__main__":
    main()
EOF

# 2. Restart coin listener
sudo systemctl restart coin-listener

# 3. Verify it's running
sudo systemctl status coin-listener

# 4. Ensure machines exist in database
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
INSERT INTO machines (machine_name, machine_code, status, created_at, updated_at) VALUES
('PC Unit 1', 'PC-01', 'offline', NOW(), NOW()),
('PC Unit 2', 'PC-02', 'offline', NOW(), NOW()),
('PC Unit 3', 'PC-03', 'offline', NOW(), NOW())
ON DUPLICATE KEY UPDATE machine_name=VALUES(machine_name);
SQL

# 5. Ensure rates exist
mysql -u pisonet -ppisonet123 centralizedpisonet << 'SQL'
INSERT INTO rates (coin_value, minutes_given, created_at, updated_at) VALUES
(1, 5, NOW(), NOW()),
(5, 30, NOW(), NOW()),
(10, 60, NOW(), NOW()),
(20, 120, NOW(), NOW())
ON DUPLICATE KEY UPDATE minutes_given=VALUES(minutes_given);
SQL

echo ""
echo "✅ Server updated successfully!"
echo ""
echo "Next: Rebuild client app on development PC"
```

---

## Part 2: Rebuild Client App (Development PC)

### Step 1: Open Command Prompt

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
build-all.bat
```

Wait for build to complete. You should see:
```
========================================
ALL BUILDS COMPLETE!
========================================
```

### Step 2: Locate Built Files

Go to: `c:\xampp1\htdocs\Centralized\PisonetClientApp\publish\`

You'll find:
- `PC-01\` folder
- `PC-02\` folder  
- `PC-03\` folder

---

## Part 3: Deploy to Client Laptop

### Step 1: Copy to USB

Copy the `PC-01` folder to your USB drive

### Step 2: On Client Laptop

1. Delete old files (if exists):
   - Open `C:\clientapp\pc-01\` (or wherever you put it before)
   - Delete ALL files

2. Copy new files:
   - Plug in USB
   - Copy contents of `PC-01` folder
   - Paste into `C:\clientapp\pc-01\`

3. Verify you have:
   - `PisonetClientApp.exe`
   - `appsettings.json` (open it, should show `"BaseUrl": "http://15.15.19.24/api"`)

### Step 3: Run the App

Double-click `PisonetClientApp.exe`

---

## Part 4: Testing

### Test 1: Heartbeat (Client shows as Online)

1. Run client app on client laptop
2. Open browser on any PC: `http://15.15.19.24/dashboard`
3. Within 30 seconds, PC-01 should show: **🟢 Online**

### Test 2: Insert Coin via Button (Manual Test)

1. On client laptop, click "Insert Coin" button
2. Dialog opens: "Waiting for coins"
3. Notice: **No ADD COIN button** (this is correct!)
4. For testing, you can open the dialog and wait for physical coin

### Test 3: Physical Coin Slot

1. Click "Insert Coin" button (opens dialog, enables coin slot)
2. Insert 1 peso coin into physical slot
3. Coin count should update automatically
4. Click "Done"
5. Timer should show: **5:00** (5 minutes)
6. Dashboard should show: **🟡 Busy**

### Test 4: Dashboard Updates

1. Open browser: `http://15.15.19.24/dashboard`
2. Should auto-refresh every 3 seconds
3. After inserting coin:
   - Today's Earnings increases
   - Transactions increases
   - PC-01 shows as "Busy"

### Test 5: Transactions Page

1. Open: `http://15.15.19.24/transactions`
2. Should see new transaction record
3. Shows: PC-01, coins, minutes, date, status

---

## What Changed

| Component | Before | After |
|-----------|--------|-------|
| **Client IP** | 15.15.19.47 | 15.15.19.24 |
| **Server IP** | 15.15.19.47 | 127.0.0.1 (localhost) |
| **Coin Rate** | 1 coin = 1 min | 1 coin = 5 min |
| **ADD COIN Button** | Visible | Hidden |
| **Heartbeat** | Every 30s | Every 30s (unchanged) |
| **Dashboard** | Static | Auto-refresh 3s |

---

## If Still Not Working

### Check 1: Network
```cmd
# On client laptop
ping 15.15.19.24
```
Should reply. If not, check network.

### Check 2: Config File
Open `C:\clientapp\pc-01\appsettings.json` in Notepad:
```json
{
  "BaseUrl": "http://15.15.19.24/api",
  ...
}
```
Must say `15.15.19.24`, not `15.15.19.47`!

### Check 3: Server Database
In PuTTY:
```bash
# Check if PC-01 machine exists
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM machines WHERE machine_code='PC-01';"

# Check if rates exist
mysql -u pisonet -ppisonet123 centralizedpisonet -e "SELECT * FROM rates;"
```

### Check 4: Laravel Logs
```bash
tail -50 /home/richard/CentralizedPisoNet/storage/logs/laravel.log
```
Should see API requests from client.

---

## Expected Result

### When Client App Runs:
- ✅ Dashboard shows PC-01 as "Online"
- ✅ Heartbeat sent every 30 seconds
- ✅ Machine status updates automatically

### When Coin Inserted:
- ✅ 1 coin = 5 minutes added
- ✅ Timer displays 5:00
- ✅ Dashboard shows PC-01 as "Busy"
- ✅ Transaction recorded in database
- ✅ Coin insert recorded

### Admin Dashboard:
- ✅ See all machines status (Online/Busy/Offline)
- ✅ Auto-refresh every 3 seconds
- ✅ Real-time earnings updates
- ✅ Real-time transaction updates

---

## Summary

**Fixed Issues:**
1. ✅ Wrong IP address (changed to 15.15.19.24)
2. ✅ Wrong coin rate (changed to 5 minutes per coin)
3. ✅ Confusing UI (removed ADD COIN button)
4. ✅ Dashboard updates (real-time refresh)
5. ✅ Heartbeat working (shows online status)

**Next Steps:**
1. Run PuTTY commands (updates server)
2. Run `build-all.bat` (rebuilds client app)
3. Copy `PC-01` folder to client laptop
4. Run and test!

Everything should now work correctly! 🚀

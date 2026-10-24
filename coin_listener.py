#!/usr/bin/env python3
import os, time, logging, requests

COIN_READ_GPIO   = 12
COIN_SET_GPIO    = 11
API_BASE_URL     = "http://127.0.0.1/api"
WEB_BASE_URL     = "http://127.0.0.1"
API_TOKEN        = "pisonet_secure_token_2024_change_in_production"
PULSE_WINDOW_SEC = 1.5
DEBOUNCE_SEC     = 0.15
RATE_REFRESH_SEC = 60
SLOT_CHECK_SEC   = 2.0

MACHINES = ["PC-01", "PC-02", "PC-03"]
COIN_MAP = {1:(1,5), 5:(5,30), 10:(10,60), 20:(20,120)}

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
    """
    Check all machines and return the one with slot_enabled=1.
    Returns (machine_code, slot_enabled) or (None, False) if none active.
    """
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

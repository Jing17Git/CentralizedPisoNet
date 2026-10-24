#!/usr/bin/env python3
import os, time, logging, requests, threading

API_BASE_URL     = "http://127.0.0.1/api"
WEB_BASE_URL     = "http://127.0.0.1"
API_TOKEN        = "pisonet_secure_token_2024_change_in_production"
PULSE_WINDOW_SEC = 0.5
DEBOUNCE_SEC     = 0.05
RATE_REFRESH_SEC = 60
SLOT_CHECK_SEC   = 1.0

# Machine configurations: (machine_code, read_gpio, set_gpio)
MACHINES = [
    ("PC-01", 12, 11),   # Pin 3 read, Pin 5 control
    ("PC-02", 16, 18),   # Pin 8 read, Pin 10 control
    ("PC-03", 22, 24),   # Pin 12 read, Pin 14 control
]

COIN_MAP = {1:(1,5), 5:(5,25), 10:(10,50), 20:(20,100)}

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.FileHandler("/var/log/coin_listener.log"), logging.StreamHandler()])

HEADERS = {"X-API-Token": API_TOKEN, "Content-Type": "application/json"}


class MachineListener:
    def __init__(self, machine_code, read_gpio, set_gpio):
        self.machine_code = machine_code
        self.read_gpio = read_gpio
        self.set_gpio = set_gpio
        self.read_path = f"/sys/class/gpio/gpio{read_gpio}"
        self.set_path = f"/sys/class/gpio/gpio{set_gpio}"
        self.slot_enabled = None
        self.pulse_count = 0
        self.counting = False
        self.last_pulse = 0.0
        self.last_state = 1

    def export_gpio(self, gpio, path):
        if not os.path.exists(path):
            with open("/sys/class/gpio/export", "w") as f:
                f.write(str(gpio))
            time.sleep(0.1)

    def setup(self):
        self.export_gpio(self.read_gpio, self.read_path)
        with open(f"{self.read_path}/direction", "w") as f:
            f.write("in")
        with open(f"{self.read_path}/edge", "w") as f:
            f.write("falling")
        logging.info(f"[{self.machine_code}] GPIO {self.read_gpio} -> INPUT (coin read)")
        
        self.export_gpio(self.set_gpio, self.set_path)
        with open(f"{self.set_path}/direction", "w") as f:
            f.write("out")
        logging.info(f"[{self.machine_code}] GPIO {self.set_gpio} -> OUTPUT (slot control)")
        self.set_slot(False)

    def read_pin(self):
        with open(f"{self.read_path}/value", "r") as f:
            return int(f.read().strip())

    def set_slot(self, enable):
        if self.slot_enabled == enable:
            return
        with open(f"{self.set_path}/value", "w") as f:
            f.write("1" if enable else "0")
        self.slot_enabled = enable
        logging.info(f"[{self.machine_code}] Slot -> {'OPEN' if enable else 'CLOSED'}")

    def get_slot_state(self):
        try:
            r = requests.get(f"{API_BASE_URL}/machines/{self.machine_code}/coins/pending", 
                           headers=HEADERS, timeout=3)
            data = r.json()
            if not data.get("success"):
                return False
            return bool(data.get("slot_enabled", False))
        except Exception as e:
            logging.warning(f"[{self.machine_code}] get_slot_state error: {e}")
            return self.slot_enabled if self.slot_enabled is not None else False

    def check_and_update_slot(self):
        wanted = self.get_slot_state()
        self.set_slot(wanted)

    def send_coin(self, pulse_count, minutes, amount):
        try:
            r = requests.post(f"{API_BASE_URL}/coins/insert",
                json={"machine_code": self.machine_code, "coins_inserted": pulse_count,
                      "minutes_purchased": minutes, "amount": amount},
                headers=HEADERS, timeout=5)
            data = r.json()
            if data.get("success"):
                p = data.get("pending", {})
                logging.info(f"[{self.machine_code}] Accumulated: {p.get('coins',0)} coins, {p.get('minutes',0)} min")
            return data.get("success", False)
        except Exception as e:
            logging.error(f"[{self.machine_code}] send_coin error: {e}")
            return False

    def process_pulse(self, pulse_count):
        if pulse_count in COIN_MAP:
            amount, minutes = COIN_MAP[pulse_count]
            logging.info(f"[{self.machine_code}] Coin: {pulse_count} pulse = P{amount} = {minutes} min")
        else:
            amount = minutes = pulse_count
            logging.warning(f"[{self.machine_code}] Unknown pulse {pulse_count}")
        self.send_coin(pulse_count, minutes, float(amount))

    def cleanup(self):
        self.set_slot(False)
        if os.path.exists(self.read_path):
            with open("/sys/class/gpio/unexport", "w") as f:
                f.write(str(self.read_gpio))
        if os.path.exists(self.set_path):
            with open("/sys/class/gpio/unexport", "w") as f:
                f.write(str(self.set_gpio))


def load_rates():
    global COIN_MAP
    try:
        r = requests.get(f"{WEB_BASE_URL}/rates/api", timeout=5)
        data = r.json()
        if data.get("success"):
            COIN_MAP = {int(k): (int(k), int(v)) for k, v in data["rates"].items()}
            logging.info(f"Rates loaded: {COIN_MAP}")
    except Exception as e:
        logging.warning(f"Could not load rates: {e}")


def main():
    load_rates()
    
    machines = [MachineListener(code, read_gpio, set_gpio) 
                for code, read_gpio, set_gpio in MACHINES]
    
    for m in machines:
        m.setup()
        m.check_and_update_slot()
    
    logging.info(f"Multi-machine coin listener running for: {[m.machine_code for m in machines]}")

    last_rate_reload = time.time()
    last_slot_check = time.time()

    try:
        while True:
            now = time.time()

            if now - last_rate_reload > RATE_REFRESH_SEC:
                load_rates()
                last_rate_reload = now

            if now - last_slot_check > SLOT_CHECK_SEC:
                for m in machines:
                    m.check_and_update_slot()
                last_slot_check = now

            for m in machines:
                current_state = m.read_pin()

                if m.slot_enabled:
                    if m.last_state == 1 and current_state == 0:
                        if now - m.last_pulse > DEBOUNCE_SEC:
                            m.pulse_count += 1
                            m.last_pulse = now
                            m.counting = True
                            logging.info(f"[{m.machine_code}] Pulse #{m.pulse_count}")

                    if m.counting and (now - m.last_pulse) > PULSE_WINDOW_SEC:
                        m.counting = False
                        m.process_pulse(m.pulse_count)
                        m.pulse_count = 0

                m.last_state = current_state

            time.sleep(0.01)

    except KeyboardInterrupt:
        logging.info("Shutting down")
    finally:
        for m in machines:
            m.cleanup()


if __name__ == "__main__":
    main()

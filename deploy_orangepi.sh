#!/bin/bash
# Run this script ON the Orange Pi 1 (Armbian) after copying the project files
# Usage: sudo bash deploy_orangepi.sh

set -e

echo "=== Installing Python requests (only dependency needed) ==="
apt install -y python3 python3-pip python3-requests 2>/dev/null || true
pip3 install requests --break-system-packages 2>/dev/null || pip3 install requests

echo "=== Setting up GPIO permissions ==="
# Allow sysfs GPIO access without root (optional, service runs as root anyway)
chmod a+rw /sys/class/gpio/export /sys/class/gpio/unexport 2>/dev/null || true

echo "=== Copying coin listener ==="
cp coin_listener.py /home/orangepi/coin_listener.py
chmod +x /home/orangepi/coin_listener.py

echo "=== Installing systemd service ==="
cp coin-listener.service /etc/systemd/system/coin-listener.service
systemctl daemon-reload
systemctl enable coin-listener
systemctl restart coin-listener

echo "=== Status ==="
systemctl status coin-listener --no-pager

echo ""
echo "Done! Coin listener is running."
echo "View live logs : journalctl -u coin-listener -f"
echo "View log file  : tail -f /var/log/coin_listener.log"
echo ""
echo "To test a coin pulse manually:"
echo "  echo 203 > /sys/class/gpio/export"
echo "  echo in  > /sys/class/gpio/gpio203/direction"
echo "  cat /sys/class/gpio/gpio203/value"

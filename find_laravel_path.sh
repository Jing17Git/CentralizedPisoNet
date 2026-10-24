#!/bin/bash
# Run these commands via PuTTY to find the correct path

echo "=== Finding Laravel installation ==="
echo ""

echo "1. Check common web directories:"
ls -la /var/www/ 2>/dev/null
echo ""
ls -la /var/www/html/ 2>/dev/null
echo ""

echo "2. Check home directory:"
ls -la /home/richard/ 2>/dev/null
echo ""

echo "3. Search for artisan file (Laravel marker):"
sudo find /var /home -name "artisan" -type f 2>/dev/null | grep -v node_modules
echo ""

echo "4. Check nginx configuration for document root:"
sudo cat /etc/nginx/sites-enabled/default | grep root
echo ""

echo "5. Current directory:"
pwd

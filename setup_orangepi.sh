#!/bin/bash
# =============================================================================
# CentralizedPisoNet - Orange Pi One Full Setup Script
# Run this on the Orange Pi after flashing Armbian
# Usage: sudo bash setup_orangepi.sh
# =============================================================================

set -e

APP_DIR="/var/www/CentralizedPisoNet"
DB_NAME="centralizedpisonet"
DB_USER="pisonet"
DB_PASS="pisonet2024"
OPI_USER="richard"

echo ""
echo "============================================="
echo "  CentralizedPisoNet - Orange Pi One Setup"
echo "============================================="
echo ""

# ── Step 1: Update system ─────────────────────────────────────────────────────
echo "[1/9] Updating system..."
apt update -y && apt upgrade -y
apt install -y git unzip zip

# ── Step 2: Install PHP 8.2 ───────────────────────────────────────────────────
echo "[2/9] Installing PHP 8.2..."
apt install -y lsb-release ca-certificates curl gnupg2

# Add Sury PHP repo (Debian/Armbian compatible)
curl -sSLo /usr/share/keyrings/deb.sury.org-php.gpg https://packages.sury.org/php/apt.gpg
echo "deb [signed-by=/usr/share/keyrings/deb.sury.org-php.gpg] https://packages.sury.org/php/ $(lsb_release -sc) main" \
    > /etc/apt/sources.list.d/php.list
apt update -y

apt install -y php8.2 php8.2-cli php8.2-fpm php8.2-mysql \
    php8.2-mbstring php8.2-xml php8.2-curl php8.2-zip \
    php8.2-bcmath php8.2-tokenizer php8.2-gd php8.2-intl

# ── Step 3: Install MariaDB (MySQL replacement for Armbian/Debian) ────────────
echo "[3/9] Installing MariaDB..."
apt install -y mariadb-server mariadb-client

# Start and enable MariaDB
systemctl start mariadb
systemctl enable mariadb

# Setup database and user
mariadb -u root <<SQL
CREATE DATABASE IF NOT EXISTS ${DB_NAME};
CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'localhost';
FLUSH PRIVILEGES;
SQL
echo "Database '${DB_NAME}' and user '${DB_USER}' created."

# ── Step 4: Install Nginx ─────────────────────────────────────────────────────
echo "[4/9] Installing Nginx..."
apt install -y nginx
systemctl start nginx
systemctl enable nginx

# ── Step 5: Install Composer ──────────────────────────────────────────────────
echo "[5/9] Installing Composer..."
curl -sS https://getcomposer.org/installer | php
mv composer.phar /usr/local/bin/composer
chmod +x /usr/local/bin/composer

# ── Step 6: Install Node.js (skipped - armhf not supported, assets pre-built) ─
echo "[6/9] Skipping Node.js (not needed on Orange Pi One armhf)..."

# ── Step 7: Deploy Laravel app ────────────────────────────────────────────────
echo "[7/9] Deploying CentralizedPisoNet..."

# Expect project folder to be at /home/orangepi/CentralizedPisoNet
# (copied via WinSCP or USB)
if [ ! -d "/home/${OPI_USER}/CentralizedPisoNet" ]; then
    echo "ERROR: /home/${OPI_USER}/CentralizedPisoNet not found!"
    echo "Please copy the project folder to the Orange Pi first."
    exit 1
fi

# Move to web directory
cp -r /home/${OPI_USER}/CentralizedPisoNet ${APP_DIR}
cd ${APP_DIR}

# Install PHP dependencies
composer install --no-dev --optimize-autoloader

# Setup .env
cp .env.example .env

# Get Orange Pi IP address
OPI_IP=$(hostname -I | awk '{print $1}')

# Write production .env
cat > .env <<ENV
APP_NAME=CentralizedPisoNet
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=http://${OPI_IP}
APP_API_TOKEN=pisonet_secure_token_2024_change_in_production

APP_LOCALE=en
APP_FALLBACK_LOCALE=en
APP_FAKER_LOCALE=en_US

APP_MAINTENANCE_DRIVER=file

BCRYPT_ROUNDS=12

LOG_CHANNEL=stack
LOG_STACK=single
LOG_DEPRECATIONS_CHANNEL=null
LOG_LEVEL=debug

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=${DB_NAME}
DB_USERNAME=${DB_USER}
DB_PASSWORD=${DB_PASS}

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_ENCRYPT=false
SESSION_PATH=/
SESSION_DOMAIN=null

BROADCAST_CONNECTION=log
FILESYSTEM_DISK=local
QUEUE_CONNECTION=database

CACHE_STORE=database
ENV

# Generate app key
php artisan key:generate

# Run migrations and seeders
php artisan migrate --force --seed

# Set permissions
chown -R www-data:www-data ${APP_DIR}
chmod -R 775 ${APP_DIR}/storage ${APP_DIR}/bootstrap/cache

# Cache config for production
php artisan config:cache
php artisan route:cache

# ── Step 8: Configure Nginx ───────────────────────────────────────────────────
echo "[8/9] Configuring Nginx..."

cat > /etc/nginx/sites-available/pisonet <<NGINX
server {
    listen 80 default_server;
    server_name _;
    root ${APP_DIR}/public;
    index index.php;

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location ~ \.php\$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME \$realpath_root\$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.ht {
        deny all;
    }
}
NGINX

# Enable site
ln -sf /etc/nginx/sites-available/pisonet /etc/nginx/sites-enabled/pisonet
rm -f /etc/nginx/sites-enabled/default

nginx -t && systemctl restart nginx
systemctl restart php8.2-fpm

# ── Step 9: Install coin listener ─────────────────────────────────────────────
echo "[9/9] Installing coin listener..."

apt install -y python3 python3-pip python3-requests

# Copy coin listener
cp /home/${OPI_USER}/coin_listener.py /home/${OPI_USER}/coin_listener.py
chmod +x /home/${OPI_USER}/coin_listener.py

# Install systemd service
cat > /etc/systemd/system/coin-listener.service <<SERVICE
[Unit]
Description=Pisonet Coin Slot Listener
After=network.target mysql.service nginx.service

[Service]
ExecStart=/usr/bin/python3 /home/${OPI_USER}/coin_listener.py
Restart=always
RestartSec=5
User=root
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
SERVICE

systemctl daemon-reload
systemctl enable coin-listener
systemctl start coin-listener

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
echo "============================================="
echo "  SETUP COMPLETE!"
echo "============================================="
echo ""
echo "  Orange Pi IP   : http://${OPI_IP}"
echo "  Admin Login    : admin@pisonet.com"
echo "  Admin Password : password"
echo ""
echo "  Database       : ${DB_NAME}"
echo "  DB User        : ${DB_USER}"
echo "  DB Password    : ${DB_PASS}"
echo ""
echo "  Coin Listener  : systemctl status coin-listener"
echo "  Coin Logs      : journalctl -u coin-listener -f"
echo ""
echo "  Update AppConfig.cs on all client PCs:"
echo "  BaseUrl = \"http://${OPI_IP}/api\""
echo "============================================="

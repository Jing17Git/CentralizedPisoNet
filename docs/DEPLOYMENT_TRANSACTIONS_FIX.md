# Transaction Recording Fix - Deployment Guide

## Changes Made

### 1. Transaction Recording - CoinApiController
**File**: `app/Http/Controllers/Api/CoinApiController.php`

**Change**: Updated `done()` method to:
- Create Transaction records when NEW sessions start (already implemented)
- Update Transaction records when EXTENDING existing sessions (NEW FIX)

**Impact**: Now both new sessions and session extensions create/update Transaction records for the Transactions page.

### 2. Route Fixes - web.php
**File**: `routes/web.php`

**Changes**:
- Changed Settings from resourceful route to explicit routes: `GET /settings` and `PUT /settings`
- Changed Lock Screen GET route name from `lock` to `lock.index` for consistency

**Impact**: Prevents 405 errors on Settings and Lock Screen pages.

### 3. Settings Form Fix
**File**: `resources/views/admin/settings/index.blade.php`

**Change**: Updated form action from `route('settings.update', 1)` to `route('settings.update')`

**Impact**: Form now posts to correct route without ID parameter.

### 4. Lock Screen Form Fix
**File**: `resources/views/admin/lockscreen/index.blade.php`

**Change**: Updated form action from `route('lock')` to `route('lock.update')`

**Impact**: Form now posts to correct named route.

## Files to Upload to Server

Upload these 4 files via WinSCP to 15.15.19.47:

1. **CoinApiController.php**
   - Local: `c:\xampp1\htdocs\Centralized\CentralizedPisoNet\app\Http\Controllers\Api\CoinApiController.php`
   - Remote: `/var/www/html/CentralizedPisoNet/app/Http/Controllers/Api/CoinApiController.php`

2. **web.php**
   - Local: `c:\xampp1\htdocs\Centralized\CentralizedPisoNet\routes\web.php`
   - Remote: `/var/www/html/CentralizedPisoNet/routes/web.php`

3. **settings/index.blade.php**
   - Local: `c:\xampp1\htdocs\Centralized\CentralizedPisoNet\resources\views\admin\settings\index.blade.php`
   - Remote: `/var/www/html/CentralizedPisoNet/resources/views/admin/settings/index.blade.php`

4. **lockscreen/index.blade.php**
   - Local: `c:\xampp1\htdocs\Centralized\CentralizedPisoNet\resources\views\admin\lockscreen\index.blade.php`
   - Remote: `/var/www/html/CentralizedPisoNet/resources/views/admin/lockscreen/index.blade.php`

## Deployment Steps

1. **Connect to Orange Pi** via WinSCP (15.15.19.47)

2. **Upload Files** to their respective locations

3. **SSH via PuTTY** and run:
   ```bash
   cd /var/www/html/CentralizedPisoNet
   sudo php artisan route:clear
   sudo php artisan cache:clear
   sudo php artisan config:clear
   sudo chown -R www-data:www-data /var/www/html/CentralizedPisoNet
   sudo chmod -R 755 /var/www/html/CentralizedPisoNet
   ```

4. **No service restart needed** - these are code changes only, no Python or system services affected

## What Now Works

### Transactions Page ✓
- Creates Transaction records when new sessions start
- Updates Transaction records when sessions are extended with more coins
- Completes Transaction records when sessions end
- Shows all transactions with filtering (daily/weekly/monthly)

### Settings Page ✓
- Form submission works without 405 errors
- Can update network settings, GPIO pins, DHCP ranges

### Lock Screen Page ✓
- Form submission works without 405 errors
- Can update lockscreen title, message, theme, timer/price visibility

### Profile Page ✓
- Already working correctly
- Can update name, email, password

### Reports Page ✓
- Already working correctly
- Shows earnings, coins, active machines, sessions
- Daily earnings chart, machine usage stats

## Testing After Deployment

1. **Test Transactions Recording**:
   - Go to Coin Test page
   - Insert coins on any machine (PC-01, PC-02, or PC-03)
   - Click "Done" to start session
   - Go to Transactions page - should see new record with status "active"
   - Insert more coins and click "Done" again
   - Check Transactions page - same record should show updated total_coins and total_minutes
   - End the session
   - Check Transactions page - status should change to "completed" with end_time

2. **Test Settings Page**:
   - Navigate to Settings
   - Change any setting (e.g., Coin Pin)
   - Click "Save Settings"
   - Should redirect back with success message (no 405 error)

3. **Test Lock Screen Page**:
   - Navigate to Lock Screen
   - Change title or message
   - Click "Save"
   - Should redirect back with success message (no 405 error)

4. **Test Profile Page**:
   - Navigate to Profile
   - Update name or email
   - Click "Update Profile"
   - Should redirect back with success message

## Database Transaction Structure

Transactions table records:
- `transaction_id`: Unique ID (TXN-xxxxx-xxx)
- `pc_unit_id`: Machine code (PC-01, PC-02, PC-03)
- `total_coins`: Total peso amount inserted
- `total_minutes`: Total minutes purchased
- `start_time`: When session started
- `end_time`: When session ended (NULL if active)
- `transaction_date`: Date of transaction
- `status`: active / completed / cancelled

## Notes

- Transaction records are business-level records for the Transactions page
- CoinTransaction records are raw coin insert events (different table)
- Both tables work together to provide complete tracking
- One Transaction per session, multiple CoinTransactions per session if coins added multiple times

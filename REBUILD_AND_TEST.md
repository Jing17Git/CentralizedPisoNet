# Quick Rebuild After Fixes

## What Was Fixed

1. **InsertCoinDialog** - Now you can click anywhere or press number keys to add coins
2. **Lockscreen** - Added delays and retry logic to ensure session updates properly
3. **Better error handling** - Shows error messages if something goes wrong

## How to Rebuild

### Option 1: Visual Studio (Recommended)

1. Open Visual Studio
2. Open `PisonetClientApp.slnx`
3. Click **Build** → **Rebuild Solution**
4. Wait ~30 seconds
5. Done!

### Option 2: Command Line

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp

dotnet clean
dotnet publish -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -o ".\publish\PC-01"
```

## How to Use the Fixed Dialog

When you click "Insert Coin" button:

### Method 1: Click to Add Coins
- Click anywhere in the dialog window
- Each click adds 1 coin
- Number shown will increase: 0 → 1 → 2 → 3...

### Method 2: Press Number Keys
- Press `1` = Add 1 coin
- Press `5` = Add 5 coins  
- Press `10` = Would try to add 10 (but only 1-9 work)
- Press `Space` or `Enter` = Add 1 coin

### Method 3: Click the Big Number
- Click on the big "0" (the coin counter)
- Each click adds 1 coin

## Testing Steps

1. Run `PisonetClientApp.exe`
2. Should show lockscreen with "PC 01"
3. Click "Insert Coin" button
4. **Dialog opens** - Click anywhere 5 times (or press 5)
5. Number shows "5"
6. Click "DONE" button
7. **Wait 2 seconds** (app polls server)
8. Lockscreen should hide
9. Timer window should appear showing remaining time
10. **Check web dashboard** - Should show transaction

## If Timer Still Doesn't Show

Check these:

1. **Server is running?**
   - Open browser: http://15.15.19.47
   - Should load the dashboard

2. **Machine exists in database?**
   - Go to http://15.15.19.47/pc-units
   - Should see PC-01 listed

3. **API token correct?**
   - Check `appsettings.json`
   - Should have: `"ApiToken": "pisonet_secure_token_2024_change_in_production"`

4. **Network connection?**
   - Open Command Prompt
   - Type: `ping 15.15.19.47`
   - Should get replies

## Debug Output

If you see an error message popup, it will show what went wrong:
- "Error: ..." = Network or API issue
- Take note of the message and we can fix it

## Next Steps

After rebuild and test works:
1. ✅ Test on current PC
2. ✅ Verify timer shows
3. ✅ Verify web transaction appears
4. ✅ Deploy to other PCs

If it still doesn't work, run the app and try to insert coins, then tell me what happens (does dialog open? can you add coins? what shows after clicking done?)

# REBUILD AND TEST - ADD COIN BUTTON FIX

## What Changed

I added a **BIG GREEN "ADD COIN" BUTTON** to the dialog. Now it's super obvious how to add coins!

## Rebuild Now

Open Command Prompt and run:

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
dotnet build
```

Wait for "Build succeeded"

## Test It

1. Go to: `c:\xampp1\htdocs\Centralized\PisonetClientApp\bin\Debug\net8.0-windows\`
2. Double-click `PisonetClientApp.exe`
3. Click "Insert Coin" button on lockscreen
4. **YOU SHOULD SEE**:
   - Dialog with title: "Insert Coins - Click + ADD COIN button"
   - Big number showing "0"
   - **BIG GREEN BUTTON that says "+ ADD COIN"** ← NEW!
   - DONE button
   - CANCEL button

5. **Click the green "+ ADD COIN" button 5 times**
6. Number should change: 0 → 1 → 2 → 3 → 4 → 5
7. Click "DONE"
8. Wait 2 seconds
9. Timer should appear

## If This Works

The time should now show on the client app when you insert coins!

## Test It Now!

Run these commands:
```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
dotnet build
```

Then test the app and tell me if you see the GREEN "ADD COIN" button!

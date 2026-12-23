# Quick Start - Build & Deploy PisoNet Client

## 🚀 Fast Track (5 Minutes)

### Step 1: Build All Versions (2 minutes)

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
build-all.bat
```

This creates 3 single-file executables:
- `publish\PC-01\PisonetClientApp.exe` + `appsettings.json`
- `publish\PC-02\PisonetClientApp.exe` + `appsettings.json`
- `publish\PC-03\PisonetClientApp.exe` + `appsettings.json`

Each exe is **~85-100 MB** (includes .NET Runtime - no installation needed!)

### Step 2: Copy to USB Drive (1 minute)

```
USB:\
├── PC-01\
│   ├── PisonetClientApp.exe
│   └── appsettings.json
├── PC-02\
│   ├── PisonetClientApp.exe
│   └── appsettings.json
└── PC-03\
    ├── PisonetClientApp.exe
    └── appsettings.json
```

### Step 3: Deploy to Each PC (2 minutes per PC)

**On PC-01**:
1. Copy `USB:\PC-01\` folder to `C:\PisonetClient\`
2. Right-click `PisonetClientApp.exe` → Send to → Desktop (create shortcut)
3. Double-click to run
4. Should show lockscreen with "PC 01"

**On PC-02**:
1. Copy `USB:\PC-02\` folder to `C:\PisonetClient\`
2. Create shortcut
3. Run
4. Should show "PC 02"

**On PC-03**:
1. Copy `USB:\PC-03\` folder to `C:\PisonetClient\`
2. Create shortcut
3. Run
4. Should show "PC 03"

---

## 📋 What Each File Does

### PisonetClientApp.exe
- Single executable file
- Contains entire application + .NET Runtime
- Self-contained - no installation needed
- Size: ~85-100 MB

### appsettings.json
```json
{
  "BaseUrl": "http://15.15.19.47/api",      ← Server address
  "ApiToken": "...",                         ← Authentication token
  "MachineCode": "PC-01",                    ← Which machine this is
  "CoinsPerMinute": 1                        ← Coin rate
}
```

**Important**: Each PC has different `MachineCode` in this file!

---

## 🔧 Updating the App

### To Update All PCs:

1. Make code changes in Visual Studio
2. Run `build-all.bat` again
3. Copy new exe to each PC (overwrite old one)
4. Restart app

**Note**: Config file (`appsettings.json`) stays the same - don't overwrite it!

### To Change Server IP:

Edit `appsettings.json` on each PC:
```json
{
  "BaseUrl": "http://NEW.IP.ADDRESS/api",
  ...
}
```

No rebuild needed!

---

## ✅ Verification

After deploying, verify on each PC:

1. **App starts** → Shows lockscreen
2. **Shows correct PC number** → PC 01, PC 02, or PC 03
3. **Can insert coins** → Dialog opens
4. **Session starts** → Timer counts down
5. **Transaction created** → Check web dashboard

---

## 🚨 Troubleshooting

### App won't start on client PC

**Problem**: Missing Visual C++ Runtime

**Solution**: Usually not needed for self-contained apps, but if you get an error:
- Download VC++ Redistributable: https://aka.ms/vs/17/release/vc_redist.x64.exe
- Install on client PC

### Shows wrong PC number

**Problem**: Config file not loaded or has wrong MachineCode

**Check**: Open `appsettings.json` and verify `MachineCode` is correct

### Can't connect to server

**Problem**: Network issue or wrong IP

**Check**:
1. Ping server: `ping 15.15.19.47`
2. Check `BaseUrl` in `appsettings.json`
3. Verify server is running

---

## 📦 File Structure on Client PC

```
C:\PisonetClient\
├── PisonetClientApp.exe      (85-100 MB)
└── appsettings.json           (200 bytes)

Desktop\
└── PisonetClientApp.lnk       (Shortcut)
```

That's it! No other files needed.

---

## 💡 Tips

1. **Test on current PC first** before deploying to others
2. **Keep a backup** of working exe on USB drive
3. **Don't delete appsettings.json** when updating
4. **Each PC needs unique MachineCode** in config file
5. **Same exe works on all PCs** - only config differs

---

## 📊 Build Output Summary

Running `build-all.bat` produces:

```
publish\
├── PC-01\
│   ├── PisonetClientApp.exe    ← 85-100 MB
│   └── appsettings.json         ← 200 bytes
├── PC-02\
│   ├── PisonetClientApp.exe    ← 85-100 MB
│   └── appsettings.json         ← 200 bytes
└── PC-03\
    ├── PisonetClientApp.exe    ← 85-100 MB
    └── appsettings.json         ← 200 bytes

Total: ~250-300 MB (all 3 PCs)
```

Fits easily on USB drive!

---

## 🎯 Next Steps

1. ✅ Run `build-all.bat`
2. ✅ Copy to USB
3. ✅ Deploy to PC-01 (test first)
4. ✅ Verify transaction appears in web
5. ✅ Deploy to PC-02 and PC-03
6. ✅ Done!

**Total Time**: ~15 minutes for all 3 PCs

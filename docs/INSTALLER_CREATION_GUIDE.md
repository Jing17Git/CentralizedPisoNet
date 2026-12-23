# PisoNet Client - Installer Creation Guide

## Overview

This guide shows you 3 ways to package the PisoNet Client for deployment:
1. **Single-File Executable** (Simplest - No installer needed)
2. **ZIP Package** (Manual copy & extract)
3. **MSI Installer** (Professional - Using WiX Toolset)

---

## Option 1: Single-File Executable (RECOMMENDED)

Creates one `.exe` file that contains everything. No installation needed - just copy and run!

### Step 1: Publish the Application

#### Method A: Using Visual Studio (GUI)

1. Open solution in Visual Studio
2. Right-click project → **Publish**
3. Click **New** to create new profile
4. Choose **Folder** → **Next**
5. Choose location: `publish\PC-01` → **Finish**
6. Click **Show all settings**
7. Configure:
   - **Configuration**: Release
   - **Target Framework**: net8.0-windows
   - **Deployment Mode**: Self-contained
   - **Target Runtime**: win-x64
   - **File publish options**:
     - ✅ Produce single file
     - ✅ Enable ReadyToRun compilation
     - ⬜ Trim unused code (leave unchecked)
8. Click **Save**
9. Click **Publish**

#### Method B: Using Command Line (Automated)

Open Command Prompt in project folder:

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp

dotnet publish -c Release -r win-x64 --self-contained true ^
  -p:PublishSingleFile=true ^
  -p:PublishReadyToRun=true ^
  -o ".\publish\PC-01"
```

### Step 2: Create Configuration File

Create `appsettings.json` in the publish folder:

**For PC-01** (`publish\PC-01\appsettings.json`):
```json
{
  "BaseUrl": "http://15.15.19.47/api",
  "ApiToken": "pisonet_secure_token_2024_change_in_production",
  "MachineCode": "PC-01",
  "CoinsPerMinute": 1
}
```

**For PC-02** (`publish\PC-02\appsettings.json`):
```json
{
  "BaseUrl": "http://15.15.19.47/api",
  "ApiToken": "pisonet_secure_token_2024_change_in_production",
  "MachineCode": "PC-02",
  "CoinsPerMinute": 1
}
```

**For PC-03** (`publish\PC-03\appsettings.json`):
```json
{
  "BaseUrl": "http://15.15.19.47/api",
  "ApiToken": "pisonet_secure_token_2024_change_in_production",
  "MachineCode": "PC-03",
  "CoinsPerMinute": 1
}
```

### Step 3: Update AppConfig to Read Config File

Update `AppConfig.cs`:

```csharp
using System.Text.Json;

namespace PisonetClientApp
{
    public static class AppConfig
    {
        public static string BaseUrl { get; set; } = "http://15.15.19.47/api";
        public static string ApiToken { get; set; } = "pisonet_secure_token_2024_change_in_production";
        public static string MachineCode { get; set; } = "PC-01";
        public static int CoinsPerMinute { get; set; } = 1;

        static AppConfig()
        {
            LoadConfig();
        }

        private static void LoadConfig()
        {
            try
            {
                string configPath = Path.Combine(
                    AppDomain.CurrentDomain.BaseDirectory, 
                    "appsettings.json"
                );
                
                if (File.Exists(configPath))
                {
                    string json = File.ReadAllText(configPath);
                    var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                    var config = JsonSerializer.Deserialize<ConfigModel>(json, options);
                    
                    if (config != null)
                    {
                        BaseUrl = config.BaseUrl ?? BaseUrl;
                        ApiToken = config.ApiToken ?? ApiToken;
                        MachineCode = config.MachineCode ?? MachineCode;
                        CoinsPerMinute = config.CoinsPerMinute;
                    }
                }
            }
            catch (Exception ex)
            {
                // Fallback to default values
                Console.WriteLine($"Config load error: {ex.Message}");
            }
        }

        private class ConfigModel
        {
            public string? BaseUrl { get; set; }
            public string? ApiToken { get; set; }
            public string? MachineCode { get; set; }
            public int CoinsPerMinute { get; set; } = 1;
        }
    }
}
```

### Step 4: Build All Versions

Run the included batch script:
```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
build-all.bat
```

Or manually for each PC:
```cmd
REM PC-01
dotnet publish -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -o ".\publish\PC-01"

REM PC-02
dotnet publish -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -o ".\publish\PC-02"

REM PC-03
dotnet publish -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -o ".\publish\PC-03"
```

### Step 5: Deploy to Client PCs

**What you'll have**:
```
publish\
├── PC-01\
│   ├── PisonetClientApp.exe  (85-100 MB single file)
│   └── appsettings.json
├── PC-02\
│   ├── PisonetClientApp.exe
│   └── appsettings.json
└── PC-03\
    ├── PisonetClientApp.exe
    └── appsettings.json
```

**Deployment Steps**:
1. Copy entire `PC-01` folder to USB drive
2. On target PC, copy to `C:\PisonetClient\`
3. Create desktop shortcut to `PisonetClientApp.exe`
4. Double-click to run (no installation needed!)

**Advantages**:
- ✅ No .NET Runtime installation needed (self-contained)
- ✅ Single executable file
- ✅ Just copy and run
- ✅ Easy to update (just replace exe)
- ✅ Config file separate (easy to change machine code)

---

## Option 2: ZIP Package

Create distributable ZIP files for each PC.

### Step 1: Build as Above

Follow Option 1 steps 1-4

### Step 2: Create ZIP Files

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp\publish

REM Using PowerShell to create ZIP
powershell Compress-Archive -Path "PC-01\*" -DestinationPath "PisonetClient-PC01.zip" -Force
powershell Compress-Archive -Path "PC-02\*" -DestinationPath "PisonetClient-PC02.zip" -Force
powershell Compress-Archive -Path "PC-03\*" -DestinationPath "PisonetClient-PC03.zip" -Force
```

### Step 3: Distribution

1. Copy `PisonetClient-PC01.zip` to USB drive
2. On PC-01, extract to `C:\PisonetClient\`
3. Create shortcut
4. Run

---

## Option 3: MSI Installer (Professional)

Creates a Windows Installer (`.msi`) file with proper installation experience.

### Prerequisites

Install WiX Toolset:
1. Download from: https://wixtoolset.org/releases/
2. Install WiX Toolset v4 or later
3. Install Visual Studio WiX extension

### Step 1: Create WiX Installer Project

#### Create New WiX Project

1. In Visual Studio, add new project
2. Choose **Setup Project for WiX v4** (or v3)
3. Name: `PisonetClientInstaller`

#### Or Create Manually

Create `PisonetClientInstaller.wixproj`:

```xml
<Project Sdk="WixToolset.Sdk/4.0.0">
  <PropertyGroup>
    <OutputType>Package</OutputType>
    <TargetFramework>net8.0</TargetFramework>
    <OutputPath>bin\$(Configuration)\</OutputPath>
  </PropertyGroup>
  
  <ItemGroup>
    <PackageReference Include="WixToolset.UI.wixext" Version="4.0.0" />
  </ItemGroup>
</Project>
```

### Step 2: Create Installer Definition

Create `Product.wxs`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Wix xmlns="http://wixtoolset.org/schemas/v4/wxs">
  <Product Id="*" 
           Name="PisoNet Client" 
           Language="1033" 
           Version="3.0.0.0" 
           Manufacturer="PisoNet" 
           UpgradeCode="YOUR-GUID-HERE">
    
    <Package InstallerVersion="500" 
             Compressed="yes" 
             InstallScope="perMachine" />

    <MajorUpgrade DowngradeErrorMessage="A newer version is already installed." />
    
    <MediaTemplate EmbedCab="yes" />

    <Feature Id="ProductFeature" Title="PisoNet Client" Level="1">
      <ComponentGroupRef Id="ProductComponents" />
    </Feature>

    <UI>
      <UIRef Id="WixUI_InstallDir" />
      <Publish Dialog="WelcomeDlg" Control="Next" Event="NewDialog" Value="InstallDirDlg" Order="2">1</Publish>
      <Publish Dialog="InstallDirDlg" Control="Back" Event="NewDialog" Value="WelcomeDlg" Order="2">1</Publish>
    </UI>

    <Property Id="WIXUI_INSTALLDIR" Value="INSTALLFOLDER" />
  </Product>

  <Fragment>
    <Directory Id="TARGETDIR" Name="SourceDir">
      <Directory Id="ProgramFilesFolder">
        <Directory Id="INSTALLFOLDER" Name="PisoNet Client" />
      </Directory>
      <Directory Id="ProgramMenuFolder">
        <Directory Id="ApplicationProgramsFolder" Name="PisoNet Client"/>
      </Directory>
      <Directory Id="DesktopFolder" Name="Desktop"/>
    </Directory>
  </Fragment>

  <Fragment>
    <ComponentGroup Id="ProductComponents" Directory="INSTALLFOLDER">
      <Component Id="MainExecutable" Guid="YOUR-GUID-HERE">
        <File Id="PisonetClientApp.exe" 
              Source="$(var.PublishDir)PisonetClientApp.exe" 
              KeyPath="yes">
          <Shortcut Id="StartMenuShortcut"
                    Directory="ApplicationProgramsFolder"
                    Name="PisoNet Client"
                    WorkingDirectory="INSTALLFOLDER"
                    Icon="AppIcon.exe"
                    IconIndex="0"
                    Advertise="yes" />
          <Shortcut Id="DesktopShortcut"
                    Directory="DesktopFolder"
                    Name="PisoNet Client"
                    WorkingDirectory="INSTALLFOLDER"
                    Icon="AppIcon.exe"
                    IconIndex="0"
                    Advertise="yes" />
        </File>
      </Component>
      
      <Component Id="ConfigFile" Guid="YOUR-GUID-HERE">
        <File Id="appsettings.json" 
              Source="$(var.PublishDir)appsettings.json" 
              KeyPath="yes" />
      </Component>
    </ComponentGroup>

    <Icon Id="AppIcon.exe" SourceFile="$(var.PublishDir)PisonetClientApp.exe" />
  </Fragment>
</Wix>
```

### Step 3: Build Installer

```cmd
dotnet build PisonetClientInstaller.wixproj -c Release
```

Output: `bin\Release\PisonetClient.msi`

### Step 4: Create Installers for Each PC

You'll need 3 separate installers or use transforms:

**Option A: 3 Separate Installers**
- Build 3 times with different `appsettings.json`
- Name outputs: `PisonetClient-PC01.msi`, `PisonetClient-PC02.msi`, etc.

**Option B: Single Installer with Machine Code Selection**
- Add custom dialog to select machine code during installation
- More complex but better user experience

---

## Comparison

| Feature | Single-File EXE | ZIP Package | MSI Installer |
|---------|----------------|-------------|---------------|
| File size | ~85-100 MB | ~85-100 MB | ~90-110 MB |
| Installation | Copy & Run | Extract & Run | Run installer |
| Uninstall | Delete folder | Delete folder | Programs & Features |
| Desktop shortcut | Manual | Manual | Automatic |
| Start menu entry | Manual | Manual | Automatic |
| Updates | Replace exe | Replace files | Run new installer |
| Professional look | ❌ | ❌ | ✅ |
| Complexity | ⭐ Easy | ⭐⭐ Medium | ⭐⭐⭐⭐ Hard |
| **Recommended for** | Quick deployment | USB distribution | Enterprise deployment |

---

## RECOMMENDED APPROACH

For your pisonet system, I recommend **Option 1: Single-File Executable**

### Why?
- ✅ Simplest to create and deploy
- ✅ No installer complications
- ✅ Easy to update (just replace exe)
- ✅ Config file separate (change machine code easily)
- ✅ No .NET Runtime installation needed
- ✅ Perfect for 3 PCs

### Quick Deployment Process

1. **Build once**:
   ```cmd
   dotnet publish -c Release -r win-x64 --self-contained true ^
     -p:PublishSingleFile=true -o ".\publish\PC-01"
   ```

2. **Create 3 config files** (PC-01, PC-02, PC-03)

3. **Copy to USB drive**:
   ```
   USB:\
   ├── PC-01\
   │   ├── PisonetClientApp.exe
   │   └── appsettings.json (MachineCode: PC-01)
   ├── PC-02\
   │   ├── PisonetClientApp.exe
   │   └── appsettings.json (MachineCode: PC-02)
   └── PC-03\
       ├── PisonetClientApp.exe
       └── appsettings.json (MachineCode: PC-03)
   ```

4. **On each PC**:
   - Copy corresponding folder to `C:\PisonetClient\`
   - Right-click exe → Send to → Desktop (create shortcut)
   - Done!

---

## Automated Build Script

I've created `build-all.bat` for you. Just run it:

```cmd
cd c:\xampp1\htdocs\Centralized\PisonetClientApp
build-all.bat
```

This will:
1. Build single-file executable
2. Create config file
3. Output to `.\publish\PC-01\`

Then manually copy for PC-02 and PC-03 with updated configs.

---

## File Sizes

- **Debug build** (with DLLs): ~15 MB + .NET Runtime required
- **Single-file self-contained**: ~85-100 MB (includes .NET Runtime)
- **Single-file trimmed**: ~40-50 MB (removes unused code - may cause issues)

**Recommendation**: Use self-contained without trimming for reliability.

---

## Next Steps

1. ✅ Update `AppConfig.cs` to read from `appsettings.json`
2. ✅ Rebuild solution
3. ✅ Run publish command
4. ✅ Create 3 config files
5. ✅ Test on current PC
6. ✅ Copy to USB and deploy to other PCs

Total time: **~10 minutes for all 3 PCs**

@echo off
echo ========================================
echo Building PisoNet Client for all PCs
echo ========================================
echo.

REM Check if dotnet is installed
dotnet --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: .NET SDK not found!
    echo Please install .NET 8.0 SDK from https://dotnet.microsoft.com/download
    pause
    exit /b 1
)

echo Cleaning old builds...
if exist "publish" rmdir /s /q "publish"
mkdir "publish"

echo.
echo ========================================
echo Building for PC-01...
echo ========================================
dotnet publish -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:PublishReadyToRun=true -o ".\publish\PC-01"
if errorlevel 1 goto error
copy /y "appsettings.PC-01.json" ".\publish\PC-01\appsettings.json"
echo PC-01 build complete!

echo.
echo ========================================
echo Building for PC-02...
echo ========================================
dotnet publish -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:PublishReadyToRun=true -o ".\publish\PC-02"
if errorlevel 1 goto error
copy /y "appsettings.PC-02.json" ".\publish\PC-02\appsettings.json"
echo PC-02 build complete!

echo.
echo ========================================
echo Building for PC-03...
echo ========================================
dotnet publish -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:PublishReadyToRun=true -o ".\publish\PC-03"
if errorlevel 1 goto error
copy /y "appsettings.PC-03.json" ".\publish\PC-03\appsettings.json"
echo PC-03 build complete!

echo.
echo ========================================
echo ALL BUILDS COMPLETE!
echo ========================================
echo.
echo Output locations:
echo - PC-01: .\publish\PC-01\PisonetClientApp.exe
echo - PC-02: .\publish\PC-02\PisonetClientApp.exe
echo - PC-03: .\publish\PC-03\PisonetClientApp.exe
echo.
echo Each folder contains:
echo - PisonetClientApp.exe (single-file, self-contained)
echo - appsettings.json (with correct machine code)
echo.
echo Next steps:
echo 1. Copy each PC folder to USB drive
echo 2. On target PC, copy to C:\PisonetClient\
echo 3. Create desktop shortcut
echo 4. Run!
echo.
pause
exit /b 0

:error
echo.
echo ========================================
echo BUILD FAILED!
echo ========================================
echo Check the error messages above
pause
exit /b 1

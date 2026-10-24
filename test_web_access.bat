@echo off
echo ========================================
echo    PisoNet Web App Connectivity Test
echo ========================================
echo.

echo [1/6] Testing network connectivity...
ping -n 2 15.15.19.24

echo.
echo [2/6] Testing HTTP port 80...
telnet 15.15.19.24 80 2>nul || echo Port 80 not accessible

echo.
echo [3/6] Testing web server response...
curl -I http://15.15.19.24 2>nul || echo HTTP request failed

echo.
echo [4/6] Testing specific endpoints...
echo Testing /login:
curl -s -w "Status: %%{http_code}\n" -o nul http://15.15.19.24/login

echo Testing /dashboard:
curl -s -w "Status: %%{http_code}\n" -o nul http://15.15.19.24/dashboard

echo Testing /api/health (if exists):
curl -s -w "Status: %%{http_code}\n" -o nul http://15.15.19.24/api/health

echo.
echo [5/6] Testing DNS resolution...
nslookup 15.15.19.24

echo.
echo [6/6] Testing from browser simulation...
curl -s -A "Mozilla/5.0" -L -w "Final Status: %%{http_code}\nFinal URL: %%{url_effective}\n" -o nul http://15.15.19.24

echo.
echo ========================================
echo Test completed. Check results above.
echo ========================================
pause
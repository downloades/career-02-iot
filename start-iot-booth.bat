@echo off
cd /d "%~dp0"

echo ==================================================
echo   [CodeOn Career Booth] PC 2. Embedded ^& IoT
echo ==================================================
echo.

if not exist "node_modules" (
    echo [1/2] Installing dependencies... ^(first run only^)
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed. Please check Node.js installation.
        pause
        exit /b 1
    )
)

echo [2/2] Starting dev server at http://localhost:5172 ...
echo       Close this window or press Ctrl + C to stop.
echo.

start "" /b cmd /c "timeout /t 2 >nul && start http://localhost:5172"
call npm run dev
pause

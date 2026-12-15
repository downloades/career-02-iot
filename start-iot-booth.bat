@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ==================================================
echo   [코드온 진로 체험관] PC 2. 임베디드 ^& IoT 부스 실행
echo ==================================================
echo.

if not exist "node_modules" (
    echo [1/2] 필요한 패키지를 설치합니다... ^(최초 1회^)
    call npm install
    if errorlevel 1 (
        echo.
        echo [오류] npm install에 실패했습니다. Node.js가 설치되어 있는지 확인하세요.
        pause
        exit /b 1
    )
)

echo [2/2] 개발 서버^(http://localhost:5172^)를 시작합니다...
echo       종료하려면 이 창을 닫거나 Ctrl + C를 누르세요.
echo.

start "" /b cmd /c "timeout /t 2 >nul && start http://localhost:5172"
call npm run dev
pause

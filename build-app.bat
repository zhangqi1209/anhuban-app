@echo off
chcp 65001 >nul
echo ==========================================
echo  安护伴 APP 构建脚本
echo ==========================================
echo.

REM 1. 构建网页
echo [1/3] 正在构建网页...
call npm run build
if errorlevel 1 (
    echo 构建失败！
    pause
    exit /b 1
)

REM 2. 同步到 Android
echo [2/3] 正在同步到 Android 项目...
call npx cap sync
if errorlevel 1 (
    echo 同步失败！
    pause
    exit /b 1
)

REM 3. 构建 Debug APK
echo [3/3] 正在构建 APK...
cd android
.\gradlew assembleDebug
if errorlevel 1 (
    echo APK 构建失败！
    cd ..
    pause
    exit /b 1
)

cd ..

echo.
echo ==========================================
echo  构建成功！
echo ==========================================
echo.
echo APK 文件位置：
echo android\app\build\outputs\apk\debug\app-debug.apk
echo.
pause

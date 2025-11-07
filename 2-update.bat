@echo off
chcp 65001 >nul
echo ========================================
echo    快速更新（重新构建并重启）
echo ========================================
echo.

echo 🛑 停止容器...
docker-compose stop

echo 🔨 重新构建镜像...
docker-compose build
if %errorlevel% neq 0 (
    echo ❌ 构建失败
    pause
    exit /b 1
)

echo 🚀 启动容器...
docker-compose up -d
if %errorlevel% neq 0 (
    echo ❌ 启动失败
    pause
    exit /b 1
)

echo.
echo ✅ 更新成功！
echo 📝 访问地址: http://localhost:3000
echo.
pause


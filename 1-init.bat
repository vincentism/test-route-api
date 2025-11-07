@echo off
chcp 65001 >nul
echo ========================================
echo    初次构建并启动容器
echo ========================================
echo.

rem 检查 Docker
where docker >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker 未安装
    pause
    exit /b 1
)

rem 创建日志目录
if not exist logs mkdir logs

echo 🔨 开始构建镜像...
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
echo ✅ 部署成功！
echo.
echo 📝 访问地址: http://localhost:3000
echo 📊 查看日志: docker-compose logs -f
echo 📂 PM2日志: logs\pm2-*.log
echo.
pause


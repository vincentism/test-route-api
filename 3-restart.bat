@echo off
chcp 65001 >nul
echo ========================================
echo    仅重启容器（不重新构建）
echo ========================================
echo.

echo 🔄 重启容器...
docker-compose restart

if %errorlevel% neq 0 (
    echo ❌ 重启失败
    pause
    exit /b 1
)

echo.
echo ✅ 重启成功！
echo 📝 访问地址: http://localhost:3000
echo.
pause


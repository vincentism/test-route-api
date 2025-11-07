@echo off
chcp 65001 >nul
echo ========================================
echo    停止并删除容器
echo ========================================
echo.

docker-compose down

echo.
echo ✅ 已停止
pause


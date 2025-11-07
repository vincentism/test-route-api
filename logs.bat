@echo off
chcp 65001 >nul
echo 📊 查看容器日志（Ctrl+C 退出）
echo.
docker-compose logs -f


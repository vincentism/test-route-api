@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo.
echo ========================================
echo   Docker 镜像源配置检查工具
echo ========================================
echo.

rem 检查 Docker Desktop 配置文件位置
set "DOCKER_CONFIG=%USERPROFILE%\.docker\daemon.json"
set "DOCKER_CONFIG_WSL=%USERPROFILE%\.wslconfig"

echo [1/3] 检查 Docker Desktop 状态...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker 未运行，请先启动 Docker Desktop
    pause
    exit /b 1
)
echo ✅ Docker 正在运行
echo.

echo [2/3] 检查当前镜像源配置...
docker info 2>nul | findstr /i "Registry Mirrors" >nul
if %errorlevel% equ 0 (
    echo ✅ 检测到已配置镜像源：
    docker info 2>nul | findstr /i "Registry Mirrors" -A 5
    echo.
    echo 如果仍然无法连接 Docker Hub，请尝试：
    echo   1. 重启 Docker Desktop
    echo   2. 检查网络连接
    echo   3. 尝试其他镜像源
) else (
    echo ❌ 未检测到镜像源配置
    echo.
)

echo [3/3] 镜像源配置方法
echo.
echo 方法一：通过 Docker Desktop GUI（推荐）
echo ----------------------------------------
echo 1. 打开 Docker Desktop
echo 2. 点击右上角齿轮图标（⚙️ Settings）
echo 3. 左侧菜单选择 "Docker Engine"
echo 4. 在 JSON 编辑器中添加以下配置：
echo.
echo    "registry-mirrors": [
echo      "https://docker.mirrors.ustc.edu.cn",
echo      "https://hub-mirror.c.163.com",
echo      "https://dockerproxy.com",
echo      "https://mirror.ccs.tencentyun.com"
echo    ],
echo.
echo 5. 点击 "Apply ^& Restart" 按钮
echo 6. 等待 Docker 重启完成
echo.
echo ----------------------------------------
echo.
echo 方法二：手动编辑配置文件（高级）
echo ----------------------------------------
echo 配置文件位置：
echo   %DOCKER_CONFIG%
echo.
echo 如果文件不存在，创建它并添加：
echo.
echo {
echo   "registry-mirrors": [
echo     "https://docker.mirrors.ustc.edu.cn",
echo     "https://hub-mirror.c.163.com",
echo     "https://dockerproxy.com",
echo     "https://mirror.ccs.tencentyun.com"
echo   ]
echo }
echo.
echo 然后重启 Docker Desktop
echo.
echo ========================================
echo.
echo 常用国内镜像源：
echo   - 中科大镜像：https://docker.mirrors.ustc.edu.cn
echo   - 网易镜像：https://hub-mirror.c.163.com
echo   - Docker 代理：https://dockerproxy.com
echo   - 腾讯云镜像：https://mirror.ccs.tencentyun.com
echo.
echo 配置完成后，运行 deploy.bat 重新部署
echo.
pause


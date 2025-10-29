@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo.
echo ========================================
echo   Dockerfile 镜像源切换工具
echo ========================================
echo.
echo 如果构建时遇到镜像拉取失败，可以切换不同的镜像站
echo.

set "DOCKERFILE=Dockerfile"

if not exist "%DOCKERFILE%" (
    echo ❌ 找不到 Dockerfile 文件
    pause
    exit /b 1
)

echo 当前可用的镜像站：
echo.
echo [1] dockerproxy.com （默认，推荐）
echo [2] docker.mirrors.ustc.edu.cn （中科大）
echo [3] hub-mirror.c.163.com （网易）
echo [4] registry.cn-hangzhou.aliyuncs.com （阿里云，需替换为你的专属地址）
echo [5] 使用官方 docker.io （如果镜像站都不可用）
echo.
set /p choice="请选择镜像站 (1-5): "

if "%choice%"=="1" (
    set "MIRROR=dockerproxy.com"
) else if "%choice%"=="2" (
    set "MIRROR=docker.mirrors.ustc.edu.cn"
) else if "%choice%"=="3" (
    set "MIRROR=hub-mirror.c.163.com"
) else if "%choice%"=="4" (
    set "MIRROR=registry.cn-hangzhou.aliyuncs.com"
    echo.
    echo ⚠️  注意：阿里云镜像需要你的专属地址
    echo    请将上面的地址替换为你从阿里云获取的专属加速器地址
    echo    格式：https://你的ID.mirror.aliyuncs.com
    echo.
) else if "%choice%"=="5" (
    set "MIRROR=docker.io"
) else (
    echo ❌ 无效选择
    pause
    exit /b 1
)

rem 仅更新 BASE_REGISTRY 构建参数，避免受 Node 版本变更影响
if "%choice%"=="5" (
    echo 正在切换到官方镜像源...
    powershell -Command "(Get-Content '%DOCKERFILE%') -replace '^ARG BASE_REGISTRY=.*$', 'ARG BASE_REGISTRY=docker.io/library' | Set-Content '%DOCKERFILE%'"
) else (
    echo 正在切换到 %MIRROR% ...
    powershell -Command "(Get-Content '%DOCKERFILE%') -replace '^ARG BASE_REGISTRY=.*$', 'ARG BASE_REGISTRY=%MIRROR%/library' | Set-Content '%DOCKERFILE%'"
)

echo.
echo ✅ 切换完成！
echo.
echo 现在可以运行 deploy.bat 重新构建
echo.
pause


@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

rem 设置错误处理
set "ERROR_OCCURRED=0"
set "ERROR_MSG="

rem 创建日志文件
set "LOG_FILE=logs\deploy_%date:~0,4%%date:~5,2%%date:~8,2%_%time:~0,2%%time:~3,2%%time:~6,2%.log"
set "LOG_FILE=!LOG_FILE: =0!"
echo 🚀 开始部署小说 SEO 应用... > "!LOG_FILE!"
echo 开始时间: %date% %time% >> "!LOG_FILE!"

echo 🚀 开始部署小说 SEO 应用...

rem 颜色定义（ANSI 转义码）
set "GREEN=[32m"
set "YELLOW=[33m"
set "RED=[31m"
set "BLUE=[34m"
set "CYAN=[36m"
set "NC=[0m"

rem 检查 Docker 是否安装
echo [INFO] 检查 Docker... >> "!LOG_FILE!"
where docker >nul 2>&1
if %errorlevel% neq 0 (
    echo %RED%❌ Docker 未安装，请先安装 Docker%NC%
    echo [ERROR] Docker 未安装 >> "!LOG_FILE!"
    goto :error_exit
)

rem 检查 Docker Compose 是否安装
echo [INFO] 检查 Docker Compose... >> "!LOG_FILE!"
where docker-compose >nul 2>&1
if %errorlevel% neq 0 (
    echo %RED%❌ Docker Compose 未安装，请先安装 Docker Compose%NC%
    echo [ERROR] Docker Compose 未安装 >> "!LOG_FILE!"
    goto :error_exit
)

rem 创建日志目录
echo %YELLOW%📁 创建日志目录...%NC%
echo [INFO] 创建日志目录 >> "!LOG_FILE!"
if not exist "logs" mkdir logs

rem 确保依赖检测文件存在（为 update.bat 做准备）
echo [INFO] 检查依赖文件... >> "!LOG_FILE!"
if exist package.json (
    powershell -NoProfile -Command "Get-FileHash -Algorithm MD5 package.json,pnpm-lock.yaml -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Hash -First 1 | Out-File -Encoding ASCII .docker-deps-checksum" 2>nul
)

rem 停止现有容器（如果存在）
rem 注意：docker-compose down 只停止当前项目的容器（根据 docker-compose.yml），不会影响其他 Docker 服务
echo %YELLOW%🛑 停止现有容器（仅限本项目）...%NC%
echo [INFO] 停止现有容器（仅限本项目） >> "!LOG_FILE!"
docker-compose down 2>nul
echo [INFO] 容器已停止 >> "!LOG_FILE!"

rem 构建 Docker 镜像（利用缓存加速）
echo %YELLOW%🔨 构建 Docker 镜像（利用缓存）...%NC%
echo %BLUE%💡 如果只改了代码，Docker 会复用依赖层，构建很快（30秒-2分钟）%NC%
echo %CYAN%💡 首次构建需要下载基础镜像 node:20-alpine（约 50MB）%NC%
echo [INFO] 开始构建 Docker 镜像... >> "!LOG_FILE!"

rem 修复：Windows 批处理中管道会覆盖 errorlevel，需要用临时文件
docker-compose build > .build_temp.log 2>&1
set BUILD_EXIT_CODE=%errorlevel%
type .build_temp.log | findstr /V "TAG" >> "!LOG_FILE!"
type .build_temp.log | findstr /V "TAG"
del .build_temp.log 2>nul

if %BUILD_EXIT_CODE% neq 0 (
    echo.
    echo [ERROR] Docker 镜像构建失败，退出码: %BUILD_EXIT_CODE% >> "!LOG_FILE!"
    echo %RED%❌ Docker 镜像构建失败！%NC%
    echo.
    echo %YELLOW%错误原因分析：%NC%
    echo   可能是网络连接问题，无法从 Docker Hub 下载基础镜像
    echo.
    echo %CYAN%解决方案：配置国内镜像源%NC%
    echo   1. 打开 Docker Desktop
    echo   2. 点击右上角齿轮图标（Settings）
    echo   3. 选择 "Docker Engine"
    echo   4. 在 JSON 配置中添加（如果已有 registry-mirrors，替换为新值）：
    echo.
    echo %GREEN%      "registry-mirrors": [%NC%
    echo %GREEN%        "https://docker.mirrors.ustc.edu.cn",%NC%
    echo %GREEN%        "https://hub-mirror.c.163.com"%NC%
    echo %GREEN%      ]%NC%
    echo.
    echo   5. 点击 "Apply ^& Restart" 重启 Docker
    echo   6. 重新运行 deploy.bat
    echo.
    set "ERROR_OCCURRED=1"
    goto :error_exit
)
echo [INFO] Docker 镜像构建成功 >> "!LOG_FILE!"

rem 启动容器
echo %YELLOW%🚀 启动容器...%NC%
echo [INFO] 启动容器... >> "!LOG_FILE!"
docker-compose up -d
if %errorlevel% neq 0 (
    echo [ERROR] 容器启动失败 >> "!LOG_FILE!"
    set "ERROR_OCCURRED=1"
    goto :error_exit
)
echo [INFO] 容器启动命令执行成功 >> "!LOG_FILE!"

rem 等待应用启动
echo %YELLOW%⏳ 等待应用启动...%NC%
timeout /t 10 /nobreak >nul

rem 检查容器状态
echo [INFO] 检查容器状态... >> "!LOG_FILE!"
docker ps | findstr novel-seo >nul
if %errorlevel% equ 0 (
    echo %GREEN%✅ 容器启动成功！%NC%
    echo [INFO] 容器启动成功 >> "!LOG_FILE!"
) else (
    echo %RED%❌ 容器启动失败%NC%
    echo [ERROR] 容器启动失败 >> "!LOG_FILE!"
    echo %YELLOW%查看日志：%NC%
    docker-compose logs >> "!LOG_FILE!" 2>&1
    docker-compose logs
    set "ERROR_OCCURRED=1"
    goto :error_exit
)

rem 显示容器信息
echo %GREEN%📊 容器信息：%NC%
docker ps | findstr novel-seo

rem 显示访问地址
echo.
echo %GREEN%✅ 部署完成！%NC%
echo %YELLOW%📝 访问地址：%NC%
echo   - 应用地址: http://localhost:3000
echo   - 健康检查: http://localhost:3000/api/health
echo.
echo %YELLOW%📋 常用命令：%NC%
echo   查看日志: docker-compose logs -f
echo   停止服务: docker-compose down
echo   重启服务: docker-compose restart
echo.
echo %GREEN%🎉 部署成功！%NC%
echo.
echo %CYAN%💡 下次更新请使用：%NC%
echo   update.bat  （智能检测变更，利用缓存，更新更快）

rem 记录成功日志
echo [INFO] 部署完成！ >> "!LOG_FILE!"
echo 结束时间: %date% %time% >> "!LOG_FILE!"
echo.
echo %CYAN%📄 部署日志已保存到: !LOG_FILE!%NC%
goto :end

:error_exit
echo [ERROR] 部署过程中发生错误！ >> "!LOG_FILE!"
echo 结束时间: %date% %time% >> "!LOG_FILE!"
echo.
echo %RED%❌ 部署失败！%NC%
echo %YELLOW%📄 详细日志已保存到: !LOG_FILE!%NC%
echo.
echo 正在查看错误日志...
type "!LOG_FILE!"
pause
exit /b 1

:end
pause
endlocal


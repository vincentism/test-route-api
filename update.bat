@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

rem 创建日志文件
set "LOG_FILE=logs\update_%date:~0,4%%date:~5,2%%date:~8,2%_%time:~0,2%%time:~3,2%%time:~6,2%.log"
set "LOG_FILE=!LOG_FILE: =0!"
echo 🔄 开始快速更新... > "!LOG_FILE!"
echo 开始时间: %date% %time% >> "!LOG_FILE!"

echo 🔄 开始快速更新...

rem 颜色定义
set "GREEN=[32m"
set "YELLOW=[33m"
set "RED=[31m"
set "BLUE=[34m"
set "CYAN=[36m"
set "NC=[0m"

rem 检查 Docker
echo [INFO] 检查 Docker... >> "!LOG_FILE!"
where docker >nul 2>&1 || where docker-compose >nul 2>&1
if %errorlevel% neq 0 (
    echo %RED%❌ 请先安装 Docker 和 Docker Compose%NC%
    echo [ERROR] Docker 未安装 >> "!LOG_FILE!"
    goto :error_exit
)

rem 检测依赖文件是否变更
set "CHECK_CACHE=true"
set "DEPS_CHANGED=false"

if "%1"=="--no-cache" (
    set "CHECK_CACHE=false"
    set "DEPS_CHANGED=true"
    echo %YELLOW%⚠️  强制重新构建（不使用缓存）%NC%
) else if "%1"=="-f" (
    set "CHECK_CACHE=false"
    set "DEPS_CHANGED=true"
    echo %YELLOW%⚠️  强制重新构建（不使用缓存）%NC%
) else (
    rem 检查依赖文件变更
    if exist ".docker-deps-checksum" (
        rem 使用 PowerShell 计算 MD5 并比较
        for /f "delims=" %%a in ('powershell -NoProfile -Command "if (Test-Path package.json) { if (Test-Path .docker-deps-checksum) { $hash1 = (Get-FileHash -Algorithm MD5 package.json).Hash; $hash2 = Get-Content .docker-deps-checksum -First 1; if ($hash1 -ne $hash2) { exit 1 } else { exit 0 } } else { exit 1 } } else { exit 0 }"') do set "check_result=%%a"
        if !errorlevel! neq 0 (
            set "DEPS_CHANGED=true"
        )
    ) else (
        rem 首次运行
        set "DEPS_CHANGED=true"
    )
)

rem 如果没有检查工具，使用文件修改时间
if "%DEPS_CHANGED%"=="false" (
    if exist package.json (
        if exist .docker-deps-time (
            powershell -NoProfile -Command "$current = (Get-Item package.json).LastWriteTime.ToString('yyyyMMddHHmmss'); $stored = Get-Content .docker-deps-time -ErrorAction SilentlyContinue; if ($current -ne $stored) { exit 1 } else { exit 0 }" >nul 2>&1
            if !errorlevel! neq 0 (
                set "DEPS_CHANGED=true"
            )
        ) else (
            set "DEPS_CHANGED=true"
        )
    )
)

rem 显示更新类型提示
echo %BLUE%📝 更新类型检测：%NC%
if "%DEPS_CHANGED%"=="true" (
    echo %CYAN%  📦 检测到依赖变更（package.json 或 pnpm-lock.yaml）%NC%
    echo %YELLOW%  ⏱️  预计构建时间: 3-10 分钟（需要重新安装依赖）%NC%
    echo %BLUE%  💡 Docker 会重新安装 node_modules，这需要一些时间%NC%
) else (
    echo %GREEN%  ✅ 只检测到代码变更（依赖未更改）%NC%
    echo %GREEN%  ⏱️  预计构建时间: 30秒-2分钟（使用缓存，很快！）%NC%
    echo %BLUE%  💡 Docker 会复用依赖层缓存%NC%
)
echo.

rem 保存依赖校验和（在构建前）
if "%DEPS_CHANGED%"=="true" (
    if exist package.json (
        powershell -NoProfile -Command "Get-FileHash -Algorithm MD5 package.json -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Hash -First 1 | Out-File -Encoding ASCII .docker-deps-checksum" 2>nul
        powershell -NoProfile -Command "(Get-Item package.json).LastWriteTime.ToString('yyyyMMddHHmmss') | Out-File -Encoding ASCII .docker-deps-time" 2>nul
    )
)

rem 步骤1: 构建新镜像（旧容器继续运行，服务不中断）
echo [INFO] 开始构建镜像... >> "!LOG_FILE!"
if "%CHECK_CACHE%"=="false" (
    echo %YELLOW%🔨 步骤 1/2: 构建新镜像（不使用缓存，旧服务继续运行）...%NC%
    docker-compose build --no-cache 2>&1 | findstr /V "TAG" >> "!LOG_FILE!"
) else if "%DEPS_CHANGED%"=="true" (
    echo %YELLOW%🔨 步骤 1/2: 构建新镜像（重新安装依赖，旧服务继续运行）...%NC%
    echo %CYAN%  📦 Docker 会重新安装依赖层（这需要 2-5 分钟）%NC%
    docker-compose build 2>&1 | findstr /V "TAG" >> "!LOG_FILE!"
) else (
    echo %YELLOW%🔨 步骤 1/2: 构建新镜像（利用缓存，旧服务继续运行）...%NC%
    echo %GREEN%  ⚡ Docker 会复用依赖层，构建很快%NC%
    docker-compose build 2>&1 | findstr /V "TAG" >> "!LOG_FILE!"
)

if %errorlevel% neq 0 (
    echo [ERROR] Docker 镜像构建失败 >> "!LOG_FILE!"
    goto :error_exit
)
echo [INFO] Docker 镜像构建成功 >> "!LOG_FILE!"

rem 步骤2: 快速切换
echo %YELLOW%🔄 步骤 2/2: 切换容器（约 3-5 秒停机）...%NC%
echo [INFO] 切换容器... >> "!LOG_FILE!"
docker-compose up -d
if %errorlevel% neq 0 (
    echo [ERROR] 容器启动失败 >> "!LOG_FILE!"
    goto :error_exit
)

rem 等待应用启动
echo %YELLOW%⏳ 等待应用启动...%NC%
timeout /t 8 /nobreak >nul

rem 验证
echo [INFO] 检查容器状态... >> "!LOG_FILE!"
docker ps | findstr novel-seo >nul
if %errorlevel% equ 0 (
    echo %GREEN%✅ 更新成功！%NC%
    echo [INFO] 容器更新成功 >> "!LOG_FILE!"
) else (
    echo %RED%❌ 更新失败%NC%
    echo [ERROR] 容器未运行 >> "!LOG_FILE!"
    docker-compose logs --tail=50
    goto :error_exit
)

rem 显示结果
echo.
echo %GREEN%🎉 更新完成！%NC%
echo %YELLOW%📝 访问地址: http://localhost:3000%NC%
echo.
echo %BLUE%⏱️  构建时间说明：%NC%
echo   • 首次构建: 3-10 分钟（需要安装依赖）
echo   • 只改代码: 30秒-2分钟 ✅ （依赖层使用缓存，很快！）
echo   • 改依赖: 3-10 分钟（需要重新安装依赖）
echo.
echo %BLUE%💡 Docker 缓存工作原理：%NC%
if "%DEPS_CHANGED%"=="true" (
    echo   检测到依赖变更，Docker 会：
    echo   1. 重新安装依赖层 (node_modules) → 需要 2-5 分钟 🔄
    echo   2. 重新构建代码层 → 需要 1-5 分钟 🔨
    echo   💡 这是因为 package.json 或 pnpm-lock.yaml 变化了，必须重新安装依赖
) else (
    echo   只改了源代码，Docker 会：
    echo   1. 依赖层 (node_modules) → 使用缓存 ✅（这就是为什么快）
    echo   2. 代码层 → 重新构建 🔨（只需30秒-2分钟）
)
echo.
echo %CYAN%💡 提示：%NC%
echo   • 如果需要强制重新安装依赖，使用: update.bat --no-cache
echo   • 脚本会自动检测依赖变更，无需手动处理
echo.

rem 记录成功日志
echo [INFO] 更新完成！ >> "!LOG_FILE!"
echo 结束时间: %date% %time% >> "!LOG_FILE!"
echo %CYAN%📄 更新日志已保存到: !LOG_FILE!%NC%
goto :end

:error_exit
echo [ERROR] 更新过程中发生错误！ >> "!LOG_FILE!"
echo 结束时间: %date% %time% >> "!LOG_FILE!"
echo.
echo %RED%❌ 更新失败！%NC%
echo %YELLOW%📄 详细日志已保存到: !LOG_FILE!%NC%
echo.
echo 正在查看错误日志...
type "!LOG_FILE!"
pause
exit /b 1

:end
pause
endlocal


#!/bin/bash

# 快速更新脚本
# 核心优势：利用 Docker 构建缓存，只改代码时构建很快（30秒-2分钟）

set -e

echo "🔄 开始快速更新..."

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# 检查 Docker
if ! command -v docker &> /dev/null || ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ 请先安装 Docker 和 Docker Compose${NC}"
    exit 1
fi

# 检测依赖文件是否变更
CHECK_CACHE="true"
if [ "$1" == "--no-cache" ] || [ "$1" == "-f" ]; then
    CHECK_CACHE="false"
    DEPS_CHANGED="true"
    echo -e "${YELLOW}⚠️  强制重新构建（不使用缓存）${NC}"
else
    # 检查依赖文件变更（通过校验和）
    DEPS_CHANGED="false"
    if [ -f ".docker-deps-checksum" ]; then
        # 检查 package.json 或 pnpm-lock.yaml 是否有变更
        if command -v md5sum &> /dev/null; then
            CURRENT_SUM=$(cat package.json pnpm-lock.yaml 2>/dev/null | md5sum | cut -d' ' -f1)
            STORED_SUM=$(cat .docker-deps-checksum 2>/dev/null | cut -d' ' -f1 || echo "")
            if [ "$CURRENT_SUM" != "$STORED_SUM" ] && [ -n "$CURRENT_SUM" ]; then
                DEPS_CHANGED="true"
            fi
        elif command -v md5 &> /dev/null; then
            CURRENT_SUM=$(cat package.json pnpm-lock.yaml 2>/dev/null | md5)
            STORED_SUM=$(cat .docker-deps-checksum 2>/dev/null || echo "")
            if [ "$CURRENT_SUM" != "$STORED_SUM" ] && [ -n "$CURRENT_SUM" ]; then
                DEPS_CHANGED="true"
            fi
        else
            # 如果没有 md5 工具，检查文件修改时间
            if [ -f "package.json" ] && [ -f "pnpm-lock.yaml" ]; then
                PKG_TIME=$(stat -f "%m" package.json 2>/dev/null || stat -c "%Y" package.json 2>/dev/null || echo "0")
                LOCK_TIME=$(stat -f "%m" pnpm-lock.yaml 2>/dev/null || stat -c "%Y" pnpm-lock.yaml 2>/dev/null || echo "0")
                if [ -f ".docker-deps-time" ]; then
                    STORED_TIME=$(cat .docker-deps-time 2>/dev/null || echo "0")
                    if [ "$PKG_TIME" != "$STORED_TIME" ] || [ "$LOCK_TIME" != "$STORED_TIME" ]; then
                        DEPS_CHANGED="true"
                    fi
                else
                    DEPS_CHANGED="true"
                fi
            fi
        fi
    else
        # 首次运行
        DEPS_CHANGED="true"
    fi
fi

# 显示更新类型提示
echo -e "${BLUE}📝 更新类型检测：${NC}"
if [ "$DEPS_CHANGED" == "true" ]; then
    echo -e "${CYAN}  📦 检测到依赖变更（package.json 或 pnpm-lock.yaml）${NC}"
    echo -e "${YELLOW}  ⏱️  预计构建时间: 3-10 分钟（需要重新安装依赖）${NC}"
    echo -e "${BLUE}  💡 Docker 会重新安装 node_modules，这需要一些时间${NC}"
else
    echo -e "${GREEN}  ✅ 只检测到代码变更（依赖未更改）${NC}"
    echo -e "${GREEN}  ⏱️  预计构建时间: 30秒-2分钟（使用缓存，很快！）${NC}"
    echo -e "${BLUE}  💡 Docker 会复用依赖层缓存${NC}"
fi
echo ""

# 保存依赖校验和（在构建前）
if [ "$DEPS_CHANGED" == "true" ]; then
    if command -v md5sum &> /dev/null; then
        cat package.json pnpm-lock.yaml 2>/dev/null | md5sum > .docker-deps-checksum 2>/dev/null || true
    elif command -v md5 &> /dev/null; then
        cat package.json pnpm-lock.yaml 2>/dev/null | md5 > .docker-deps-checksum 2>/dev/null || true
    else
        # 使用文件修改时间
        PKG_TIME=$(stat -f "%m" package.json 2>/dev/null || stat -c "%Y" package.json 2>/dev/null || echo "$(date +%s)")
        echo "$PKG_TIME" > .docker-deps-time 2>/dev/null || true
    fi
fi

# 步骤1: 构建新镜像（旧容器继续运行，服务不中断）
if [ "$CHECK_CACHE" == "false" ]; then
    echo -e "${YELLOW}🔨 步骤 1/2: 构建新镜像（不使用缓存，旧服务继续运行）...${NC}"
    docker-compose build --no-cache
elif [ "$DEPS_CHANGED" == "true" ]; then
    echo -e "${YELLOW}🔨 步骤 1/2: 构建新镜像（重新安装依赖，旧服务继续运行）...${NC}"
    echo -e "${CYAN}  📦 Docker 会重新安装依赖层（这需要 2-5 分钟）${NC}"
    docker-compose build
else
    echo -e "${YELLOW}🔨 步骤 1/2: 构建新镜像（利用缓存，旧服务继续运行）...${NC}"
    echo -e "${GREEN}  ⚡ Docker 会复用依赖层，构建很快${NC}"
    docker-compose build
fi

# 步骤2: 快速切换（docker-compose up -d 会先停止旧容器再启动新容器）
echo -e "${YELLOW}🔄 步骤 2/2: 切换容器（约 3-5 秒停机）...${NC}"
docker-compose up -d

# 等待应用启动
echo -e "${YELLOW}⏳ 等待应用启动...${NC}"
sleep 8

# 验证
if docker ps | grep -q novel-seo; then
    echo -e "${GREEN}✅ 更新成功！${NC}"
else
    echo -e "${RED}❌ 更新失败${NC}"
    docker-compose logs --tail=50
    exit 1
fi

# 显示结果
echo ""
echo -e "${GREEN}🎉 更新完成！${NC}"
echo -e "${YELLOW}📝 访问地址: http://localhost:3000${NC}"
echo ""
echo -e "${BLUE}⏱️  构建时间说明：${NC}"
echo "  • 首次构建: 3-10 分钟（需要安装依赖）"
echo "  • 只改代码: 30秒-2分钟 ✅ （依赖层使用缓存，很快！）"
echo "  • 改依赖: 3-10 分钟（需要重新安装依赖）"
echo ""
echo -e "${BLUE}💡 Docker 缓存工作原理：${NC}"
if [ "$DEPS_CHANGED" == "true" ]; then
    echo "  检测到依赖变更，Docker 会："
    echo "  1. 重新安装依赖层 (node_modules) → 需要 2-5 分钟 🔄"
    echo "  2. 重新构建代码层 → 需要 1-5 分钟 🔨"
    echo "  💡 这是因为 package.json 或 pnpm-lock.yaml 变化了，必须重新安装依赖"
else
    echo "  只改了源代码，Docker 会："
    echo "  1. 依赖层 (node_modules) → 使用缓存 ✅（这就是为什么快）"
    echo "  2. 代码层 → 重新构建 🔨（只需30秒-2分钟）"
fi
echo ""
echo -e "${CYAN}💡 提示：${NC}"
echo "  • 如果需要强制重新安装依赖，使用: ./update.sh --no-cache"
echo "  • 脚本会自动检测依赖变更，无需手动处理"
echo ""

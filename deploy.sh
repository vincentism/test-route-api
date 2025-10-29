#!/bin/bash

# 小说 SEO 应用 Docker 部署脚本

set -e

echo "🚀 开始部署小说 SEO 应用..."

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker 未安装，请先安装 Docker${NC}"
    exit 1
fi

# 检查 Docker Compose 是否安装
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose 未安装，请先安装 Docker Compose${NC}"
    exit 1
fi

# 创建日志目录
echo -e "${YELLOW}📁 创建日志目录...${NC}"
mkdir -p logs

# 确保依赖检测文件存在（为 update.sh 做准备）
if command -v md5sum &> /dev/null; then
    cat package.json pnpm-lock.yaml 2>/dev/null | md5sum > .docker-deps-checksum 2>/dev/null || true
elif command -v md5 &> /dev/null; then
    cat package.json pnpm-lock.yaml 2>/dev/null | md5 > .docker-deps-checksum 2>/dev/null || true
else
    PKG_TIME=$(stat -f "%m" package.json 2>/dev/null || stat -c "%Y" package.json 2>/dev/null || echo "$(date +%s)")
    echo "$PKG_TIME" > .docker-deps-time 2>/dev/null || true
fi

# 停止现有容器（如果存在）
# 注意：docker-compose down 只停止当前项目的容器（根据 docker-compose.yml），不会影响其他 Docker 服务
echo -e "${YELLOW}🛑 停止现有容器（仅限本项目）...${NC}"
docker-compose down 2>/dev/null || true

# 构建 Docker 镜像（利用缓存加速）
echo -e "${YELLOW}🔨 构建 Docker 镜像（利用缓存）...${NC}"
echo -e "${BLUE}💡 如果只改了代码，Docker 会复用依赖层，构建很快（30秒-2分钟）${NC}"
docker-compose build

# 启动容器
echo -e "${YELLOW}🚀 启动容器...${NC}"
docker-compose up -d

# 等待应用启动
echo -e "${YELLOW}⏳ 等待应用启动...${NC}"
sleep 10

# 检查容器状态
if docker ps | grep -q novel-seo; then
    echo -e "${GREEN}✅ 容器启动成功！${NC}"
else
    echo -e "${RED}❌ 容器启动失败${NC}"
    echo -e "${YELLOW}查看日志：${NC}"
    docker-compose logs
    exit 1
fi

# 显示容器信息
echo -e "${GREEN}📊 容器信息：${NC}"
docker ps | grep novel-seo

# 显示访问地址
echo ""
echo -e "${GREEN}✅ 部署完成！${NC}"
echo -e "${YELLOW}📝 访问地址：${NC}"
echo "  - 应用地址: http://localhost:3000"
echo "  - 健康检查: http://localhost:3000/api/health"
echo ""
echo -e "${YELLOW}📋 常用命令：${NC}"
echo "  查看日志: docker-compose logs -f"
echo "  停止服务: docker-compose down"
echo "  重启服务: docker-compose restart"
echo ""
echo -e "${GREEN}🎉 部署成功！${NC}"
echo ""
echo -e "${CYAN}💡 下次更新请使用：${NC}"
echo "  ./update.sh  （智能检测变更，利用缓存，更新更快）"


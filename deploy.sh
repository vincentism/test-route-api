#!/bin/bash

# 小说 SEO 应用 Docker 部署脚本

# 设置错误处理
ERROR_OCCURRED=0
ERROR_MSG=""

# 创建日志文件
LOG_DIR="logs"
mkdir -p "$LOG_DIR"
LOG_FILE="${LOG_DIR}/deploy_$(date +%Y%m%d_%H%M%S).log"

echo "🚀 开始部署小说 SEO 应用..." | tee "$LOG_FILE"
echo "开始时间: $(date)" | tee -a "$LOG_FILE"
echo ""

echo "🚀 开始部署小说 SEO 应用..."

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# 错误退出函数
error_exit() {
    echo "[ERROR] 部署过程中发生错误！" >> "$LOG_FILE"
    echo "结束时间: $(date)" >> "$LOG_FILE"
    echo ""
    echo -e "${RED}❌ 部署失败！${NC}"
    echo -e "${YELLOW}📄 详细日志已保存到: $LOG_FILE${NC}"
    echo ""
    echo "正在查看错误日志..."
    cat "$LOG_FILE"
    exit 1
}

# 检查 Docker 是否安装
echo "[INFO] 检查 Docker..." >> "$LOG_FILE"
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker 未安装，请先安装 Docker${NC}"
    echo "[ERROR] Docker 未安装" >> "$LOG_FILE"
    error_exit
fi

# 检查 Docker Compose 是否安装
echo "[INFO] 检查 Docker Compose..." >> "$LOG_FILE"
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose 未安装，请先安装 Docker Compose${NC}"
    echo "[ERROR] Docker Compose 未安装" >> "$LOG_FILE"
    error_exit
fi

# 创建日志目录
echo -e "${YELLOW}📁 创建日志目录...${NC}"
echo "[INFO] 创建日志目录" >> "$LOG_FILE"
mkdir -p logs

# 确保依赖检测文件存在（为 update.sh 做准备）
echo "[INFO] 检查依赖文件..." >> "$LOG_FILE"
if [ -f package.json ]; then
    if command -v md5sum &> /dev/null; then
        cat package.json pnpm-lock.yaml 2>/dev/null | md5sum | awk '{print $1}' > .docker-deps-checksum 2>/dev/null || true
    elif command -v md5 &> /dev/null; then
        cat package.json pnpm-lock.yaml 2>/dev/null | md5 | awk '{print $1}' > .docker-deps-checksum 2>/dev/null || true
    fi
fi

# 停止现有容器（如果存在）
# 注意：docker-compose down 只停止当前项目的容器（根据 docker-compose.yml），不会影响其他 Docker 服务
echo -e "${YELLOW}🛑 停止现有容器（仅限本项目）...${NC}"
echo "[INFO] 停止现有容器（仅限本项目）" >> "$LOG_FILE"
docker-compose down 2>/dev/null || true
echo "[INFO] 容器已停止" >> "$LOG_FILE"

# 构建 Docker 镜像（利用缓存加速）
echo -e "${YELLOW}🔨 构建 Docker 镜像（利用缓存）...${NC}"
echo -e "${BLUE}💡 如果只改了代码，Docker 会复用依赖层，构建很快（30秒-2分钟）${NC}"
echo -e "${CYAN}💡 首次构建需要下载基础镜像 node:20-alpine（约 50MB）${NC}"
echo "[INFO] 开始构建 Docker 镜像..." >> "$LOG_FILE"

# 使用临时文件捕获构建输出和错误码
BUILD_TEMP_LOG=".build_temp.log"
docker-compose build > "$BUILD_TEMP_LOG" 2>&1
BUILD_EXIT_CODE=$?

# 过滤掉 TAG 行，输出到日志和控制台
grep -v "TAG" "$BUILD_TEMP_LOG" >> "$LOG_FILE" 2>/dev/null || cat "$BUILD_TEMP_LOG" >> "$LOG_FILE"
grep -v "TAG" "$BUILD_TEMP_LOG" 2>/dev/null || cat "$BUILD_TEMP_LOG"
rm -f "$BUILD_TEMP_LOG"

if [ $BUILD_EXIT_CODE -ne 0 ]; then
    echo ""
    echo "[ERROR] Docker 镜像构建失败，退出码: $BUILD_EXIT_CODE" >> "$LOG_FILE"
    echo -e "${RED}❌ Docker 镜像构建失败！${NC}"
    echo ""
    echo -e "${YELLOW}错误原因分析：${NC}"
    echo "  可能是网络连接问题，无法从 Docker Hub 下载基础镜像"
    echo ""
    echo -e "${CYAN}解决方案：配置国内镜像源${NC}"
    echo "  1. 编辑 Docker 配置文件："
    echo "     sudo mkdir -p /etc/docker"
    echo "     sudo vim /etc/docker/daemon.json"
    echo ""
    echo "  2. 添加以下内容："
    echo ""
    echo -e "${GREEN}     {${NC}"
    echo -e "${GREEN}       \"registry-mirrors\": [${NC}"
    echo -e "${GREEN}         \"https://docker.mirrors.ustc.edu.cn\",${NC}"
    echo -e "${GREEN}         \"https://hub-mirror.c.163.com\",${NC}"
    echo -e "${GREEN}         \"https://dockerproxy.com\"${NC}"
    echo -e "${GREEN}       ]${NC}"
    echo -e "${GREEN}     }${NC}"
    echo ""
    echo "  3. 重启 Docker 服务："
    echo "     sudo systemctl restart docker"
    echo ""
    echo "  4. 重新运行 ./deploy.sh"
    echo ""
    ERROR_OCCURRED=1
    error_exit
fi
echo "[INFO] Docker 镜像构建成功" >> "$LOG_FILE"

# 启动容器
echo -e "${YELLOW}🚀 启动容器...${NC}"
echo "[INFO] 启动容器..." >> "$LOG_FILE"
docker-compose up -d
if [ $? -ne 0 ]; then
    echo "[ERROR] 容器启动失败" >> "$LOG_FILE"
    ERROR_OCCURRED=1
    error_exit
fi
echo "[INFO] 容器启动命令执行成功" >> "$LOG_FILE"

# 等待应用启动
echo -e "${YELLOW}⏳ 等待应用启动...${NC}"
sleep 10

# 检查容器状态
echo "[INFO] 检查容器状态..." >> "$LOG_FILE"
if docker ps | grep -q novel-seo; then
    echo -e "${GREEN}✅ 容器启动成功！${NC}"
    echo "[INFO] 容器启动成功" >> "$LOG_FILE"
else
    echo -e "${RED}❌ 容器启动失败${NC}"
    echo "[ERROR] 容器启动失败" >> "$LOG_FILE"
    echo -e "${YELLOW}查看日志：${NC}"
    docker-compose logs >> "$LOG_FILE" 2>&1
    docker-compose logs
    ERROR_OCCURRED=1
    error_exit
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

# 记录成功日志
echo "[INFO] 部署完成！" >> "$LOG_FILE"
echo "结束时间: $(date)" >> "$LOG_FILE"
echo ""
echo -e "${CYAN}📄 部署日志已保存到: $LOG_FILE${NC}"


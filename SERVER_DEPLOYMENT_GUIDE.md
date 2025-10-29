# 服务器构建部署指南

## 📋 概述

本指南详细介绍如何在服务器上使用 Docker 构建和部署小说 SEO 应用。

**部署流程：**
```
本地开发 → 上传源码到服务器 → 服务器构建 Docker 镜像 → 启动容器
```

## 🛠️ 服务器环境要求

### 系统要求
- **操作系统**: Ubuntu 20.04+ / CentOS 7+ / Debian 10+
- **内存**: 至少 2GB RAM（推荐 4GB+）
- **存储**: 至少 10GB 可用空间
- **网络**: 稳定的网络连接

### 软件要求
- **Docker**: 20.10+
- **Docker Compose**: 1.29+
- **Git**: 用于代码同步

## 🚀 快速开始

### 第一步：安装 Docker 和 Docker Compose

#### Ubuntu/Debian 系统：
```bash
# 更新包管理器
sudo apt update

# 安装必要的包
sudo apt install -y apt-transport-https ca-certificates curl gnupg lsb-release

# 添加 Docker 官方 GPG 密钥
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# 添加 Docker 仓库
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 安装 Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 启动 Docker 服务
sudo systemctl start docker
sudo systemctl enable docker

# 将当前用户添加到 docker 组（避免每次使用 sudo）
sudo usermod -aG docker $USER
```

#### CentOS/RHEL 系统：
```bash
# 安装必要的包
sudo yum install -y yum-utils

# 添加 Docker 仓库
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo

# 安装 Docker
sudo yum install -y docker-ce docker-ce-cli containerd.io

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 启动 Docker 服务
sudo systemctl start docker
sudo systemctl enable docker

# 将当前用户添加到 docker 组
sudo usermod -aG docker $USER
```

**重要**: 安装完成后需要重新登录或执行 `newgrp docker` 使组权限生效。

### 第二步：验证安装

```bash
# 检查 Docker 版本
docker --version

# 检查 Docker Compose 版本
docker-compose --version

# 测试 Docker 是否正常工作
docker run hello-world
```

### 第三步：准备项目文件

#### 方式一：使用 Git 克隆（推荐）

```bash
# 创建项目目录
mkdir -p /opt/novel-seo
cd /opt/novel-seo

# 克隆项目（替换为你的仓库地址）
git clone https://github.com/你的用户名/novel-seo.git .

# 或者如果已有本地代码，上传到服务器
```

#### 方式二：手动上传文件

将以下文件上传到服务器：
- `Dockerfile`
- `docker-compose.yml`
- `deploy.sh`
- `package.json`
- `pnpm-lock.yaml`
- `ecosystem.config.cjs`
- `next.config.js`
- `src/` 目录
- `public/` 目录
- 其他配置文件

### 第四步：执行部署

```bash
# 进入项目目录
cd /opt/novel-seo

# 授予部署脚本执行权限
chmod +x deploy.sh

# 执行部署
./deploy.sh
```

## 📁 项目文件结构

部署前确保服务器上有以下文件结构：

```
/opt/novel-seo/
├── Dockerfile                 # Docker 镜像构建文件
├── docker-compose.yml         # Docker Compose 配置
├── deploy.sh                  # 部署脚本
├── package.json               # Node.js 依赖配置
├── pnpm-lock.yaml            # 依赖锁定文件
├── ecosystem.config.cjs       # PM2 进程管理配置
├── next.config.js            # Next.js 配置
├── .dockerignore             # Docker 忽略文件
├── src/                      # 源代码目录
│   ├── app/                  # Next.js App Router
│   ├── components/           # React 组件
│   ├── lib/                  # 工具库
│   └── ...
├── public/                   # 静态资源
└── logs/                     # 日志目录（自动创建）
```

## 🔧 详细部署流程

### 1. 构建阶段

```bash
# 手动执行构建（等同于 deploy.sh 中的构建步骤）
docker-compose build
```

**构建过程说明：**
- **Stage 1 (deps)**: 安装项目依赖
- **Stage 2 (builder)**: 构建 Next.js 应用
- **Stage 3 (runner)**: 创建生产环境镜像

**构建时间**: 通常需要 3-10 分钟，取决于：
- 服务器性能
- 网络速度
- 依赖包数量

### 2. 启动阶段

```bash
# 启动容器
docker-compose up -d
```

**启动过程：**
- 创建网络 `novel-network`
- 启动容器 `novel-seo`
- 映射端口 `3000:3000`
- 挂载日志目录
- 执行健康检查

### 3. 验证部署

```bash
# 检查容器状态
docker ps

# 查看容器日志
docker-compose logs -f

# 测试应用访问
curl http://localhost:3000/api/health
```

## 📊 监控和管理

### 查看容器状态

```bash
# 查看运行中的容器
docker ps

# 查看所有容器（包括停止的）
docker ps -a

# 查看容器详细信息
docker inspect novel-seo
```

### 查看日志

```bash
# 实时查看日志
docker-compose logs -f

# 查看最近 100 行日志
docker-compose logs --tail=100

# 查看特定服务的日志
docker-compose logs novel-seo
```

### 容器管理

```bash
# 停止服务
docker-compose down

# 重启服务
docker-compose restart

# 重新构建并启动
docker-compose up -d --build

# 进入容器内部
docker exec -it novel-seo sh
```

## 🔄 更新部署

### 方式一：使用部署脚本（推荐）

```bash
# 更新代码后重新部署
git pull  # 如果使用 Git
./deploy.sh
```

### 方式二：手动更新

```bash
# 停止现有容器
docker-compose down

# 重新构建镜像
docker-compose build

# 启动新容器
docker-compose up -d
```

### 方式三：零停机更新

```bash
# 构建新镜像（不停止现有服务）
docker-compose build

# 重新创建容器（Docker Compose 会处理平滑切换）
docker-compose up -d
```

## 🛡️ 安全配置

### 1. 防火墙设置

```bash
# Ubuntu/Debian
sudo ufw allow 3000/tcp
sudo ufw enable

# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

### 2. 反向代理（Nginx）

创建 Nginx 配置文件 `/etc/nginx/sites-available/novel-seo`：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

启用配置：
```bash
sudo ln -s /etc/nginx/sites-available/novel-seo /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 3. SSL 证书（Let's Encrypt）

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取 SSL 证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo crontab -e
# 添加：0 12 * * * /usr/bin/certbot renew --quiet
```

## 🔍 故障排除

### 常见问题

#### 1. 构建失败

**错误**: `npm ERR! code ENOENT`
```bash
# 检查 package.json 是否存在
ls -la package.json

# 检查网络连接
ping registry.npmjs.org
```

**错误**: `Docker build failed`
```bash
# 查看详细构建日志
docker-compose build --no-cache --progress=plain
```

#### 2. 容器启动失败

**检查容器状态**:
```bash
docker ps -a
docker logs novel-seo
```

**检查端口占用**:
```bash
netstat -tlnp | grep 3000
```

#### 3. 应用无法访问

**检查防火墙**:
```bash
sudo ufw status
sudo firewall-cmd --list-ports
```

**检查容器网络**:
```bash
docker network ls
docker network inspect novel-seo_novel-network
```

### 性能优化

#### 1. Docker 构建优化

```bash
# 使用构建缓存
docker-compose build --parallel

# 清理无用镜像
docker system prune -f
```

#### 2. 应用性能监控

```bash
# 查看容器资源使用
docker stats novel-seo

# 查看系统资源
htop
```

## 📝 维护任务

### 定期清理

```bash
# 清理无用的 Docker 资源
docker system prune -f

# 清理无用的镜像
docker image prune -f

# 清理无用的容器
docker container prune -f
```

### 日志管理

```bash
# 限制日志大小（在 docker-compose.yml 中添加）
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"
```

### 备份策略

```bash
# 备份应用数据
tar -czf novel-seo-backup-$(date +%Y%m%d).tar.gz /opt/novel-seo

# 备份 Docker 镜像
docker save novel-seo_novel-seo | gzip > novel-seo-image-$(date +%Y%m%d).tar.gz
```

## 🎯 最佳实践

### 1. 环境管理

- 使用环境变量管理配置
- 分离开发、测试、生产环境
- 使用 `.env` 文件管理敏感信息

### 2. 版本控制

- 使用 Git 管理代码版本
- 为每次部署打标签
- 保持部署脚本的版本控制

### 3. 监控告警

- 设置容器健康检查
- 配置日志监控
- 设置资源使用告警

### 4. 安全考虑

- 定期更新基础镜像
- 使用非 root 用户运行容器
- 限制容器权限

## 📞 技术支持

如果遇到问题，可以：

1. 查看容器日志：`docker-compose logs -f`
2. 检查系统资源：`htop`、`df -h`
3. 验证网络连接：`curl http://localhost:3000/api/health`
4. 重启服务：`docker-compose restart`

---

**部署完成后，你的应用将在 `http://服务器IP:3000` 上运行！** 🎉

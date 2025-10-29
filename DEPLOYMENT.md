# Docker 部署指南

## 前置要求

- Docker 20.10+
- Docker Compose 2.0+
- 服务器上已安装 Nginx（作为反向代理）

## 快速开始

### 0. 使用部署脚本（推荐）

```bash
# 给脚本添加可执行权限
chmod +x deploy.sh

# 运行部署脚本
./deploy.sh
```

### 1. 手动构建 Docker 镜像

```bash
# 构建镜像
docker build -t novel-seo:latest .

# 或者使用 docker-compose 构建
docker-compose build
```

### 2. 运行容器

```bash
# 使用 docker-compose（推荐）
docker-compose up -d

# 或者直接使用 docker
docker run -d \
  --name novel-seo \
  -p 3000:3000 \
  --restart unless-stopped \
  novel-seo:latest
```

### 3. 查看日志

```bash
# 查看容器日志
docker logs -f novel-seo

# 查看 PM2 日志
docker exec novel-seo cat /app/logs/out.log
docker exec novel-seo cat /app/logs/err.log

# 使用 docker-compose
docker-compose logs -f
```

### 4. 停止服务

```bash
# 使用 docker-compose
docker-compose down

# 或者直接使用 docker
docker stop novel-seo
docker rm novel-seo
```

## Nginx 反向代理配置

在你的 Nginx 配置文件中添加以下配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 如果需要 HTTPS，取消注释以下配置
    # listen 443 ssl http2;
    # ssl_certificate /path/to/cert.pem;
    # ssl_certificate_key /path/to/key.pem;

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
        
        # 设置超时时间
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

然后重新加载 Nginx：

```bash
sudo nginx -t
sudo nginx -s reload
```

## 环境变量配置

如果需要配置环境变量，可以修改 `docker-compose.yml`：

```yaml
services:
  novel-seo:
    environment:
      - NODE_ENV=production
      - PORT=3000
      # 添加你的环境变量
      - NEXT_PUBLIC_API_URL=https://api.example.com
```

## PM2 集群模式

应用配置为 PM2 集群模式，会自动使用所有可用的 CPU 核心运行多个实例。

- **进程管理**: PM2 自动重启崩溃的进程
- **日志轮转**: PM2 自动管理日志文件
- **内存监控**: 超过 1GB 内存时自动重启
- **优雅关闭**: 5秒超时时间

## 健康检查

容器包含健康检查，访问 `http://localhost:3000/api/health` 来检查应用状态。

### 查看容器健康状态

```bash
docker ps
# 查看 HEALTHY 状态

# 查看健康检查日志
docker inspect novel-seo | grep -A 10 Health
```

## 日志管理

### 查看实时日志

```bash
# 容器日志
docker logs -f novel-seo

# PM2 日志（在容器内）
docker exec -it novel-seo pm2 logs
```

### 日志文件位置

- PM2 输出日志: `/app/logs/out.log`
- PM2 错误日志: `/app/logs/err.log`
- PM2 合并日志: `/app/logs/combined.log`

日志会持久化到主机的 `./logs` 目录。

## 性能优化

### 生产环境优化建议

1. **调整 PM2 实例数**：在 `ecosystem.config.cjs` 中修改 `instances` 参数
2. **设置内存限制**：在 `ecosystem.config.cjs` 中修改 `max_memory_restart` 参数
3. **配置 Docker 资源限制**：在 `docker-compose.yml` 中添加资源限制

示例配置：

```yaml
services:
  novel-seo:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 1G
```

## 常见问题

### 1. 端口被占用

如果 3000 端口被占用，修改 `docker-compose.yml` 中的端口映射：

```yaml
ports:
  - "8080:3000"  # 使用 8080 端口对外暴露
```

### 2. 构建失败

确保所有依赖都已正确安装：

```bash
rm -rf node_modules
pnpm install
```

### 3. 应用无法访问

检查容器是否正在运行：

```bash
docker ps | grep novel-seo
```

检查日志：

```bash
docker logs novel-seo
```

### 4. 更新应用

```bash
# 1. 拉取最新代码
git pull

# 2. 重新构建镜像
docker-compose build

# 3. 重新启动服务
docker-compose up -d
```

## 监控和维护

### PM2 监控

```bash
# 在容器内查看 PM2 状态
docker exec -it novel-seo pm2 status

# 查看 PM2 监控面板
docker exec -it novel-seo pm2 monit
```

### 容器管理

```bash
# 查看容器资源使用情况
docker stats novel-seo

# 查看容器详细信息
docker inspect novel-seo
```

## 备份和恢复

### 备份日志

```bash
# 创建日志备份
tar -czf logs-backup-$(date +%Y%m%d).tar.gz ./logs
```

### 备份配置

```bash
# 备份配置文件
tar -czf config-backup-$(date +%Y%m%d).tar.gz \
  ecosystem.config.cjs \
  docker-compose.yml \
  Dockerfile
```

## 生产环境检查清单

- [ ] 已配置环境变量
- [ ] Nginx 反向代理已配置
- [ ] SSL 证书已配置（如需要）
- [ ] 日志轮转已配置
- [ ] 健康检查正常工作
- [ ] 防火墙规则已配置
- [ ] 监控和告警已设置
- [ ] 备份策略已制定


# 简化部署指南

## 📋 脚本说明

### 1️⃣ `1-init.bat` - 初次部署
第一次部署时运行，构建镜像并启动容器

```bash
1-init.bat
```

### 2️⃣ `2-update.bat` - 代码更新
修改代码后运行，重新构建镜像并重启

```bash
2-update.bat
```

### 3️⃣ `3-restart.bat` - 仅重启
不重新构建，只重启容器（用于配置变更、内存回收等）

```bash
3-restart.bat
```

### 🛑 `stop.bat` - 停止服务
停止并删除容器（镜像保留）

```bash
stop.bat
```

### 📊 `logs.bat` - 查看日志
实时查看容器日志

```bash
logs.bat
```

---

## 🚀 快速开始

### 初次部署
```bash
1-init.bat
```
等待构建完成，访问 http://localhost:3000

### 修改代码后更新
```bash
2-update.bat
```

---

## 📂 日志位置

### PM2 日志（已映射到宿主机）
- **错误日志**: `logs\err.log`
- **输出日志**: `logs\out.log`  
- **合并日志**: `logs\combined.log`

### 查看实时日志
```bash
# 方式1：容器日志
logs.bat

# 方式2：PM2 日志
type logs\out.log
type logs\err.log
```

---

## 🔧 常见操作

### 查看容器状态
```bash
docker ps
```

### 查看端口占用
```bash
netstat -ano | findstr :3000
```

### 清理无用镜像
```bash
docker image prune -f
```

### 进入容器内部
```bash
docker exec -it novel-seo sh
```

---

## ⚡ 工作流程

```mermaid
graph LR
    A[修改代码] --> B[2-update.bat]
    B --> C[自动构建]
    C --> D[自动重启]
    D --> E[访问测试]
```

---

## 💡 提示

- ✅ **代码修改后**: 运行 `2-update.bat`
- ✅ **配置修改后**: 运行 `3-restart.bat` 
- ✅ **需要重置**: 运行 `stop.bat` 后再 `1-init.bat`
- ✅ **日志查看**: 直接打开 `logs` 目录下的文件

---

## 📌 注意事项

1. **首次构建较慢**（5-10分钟），后续更新会快很多（有缓存）
2. **logs 目录会自动创建**，不要删除
3. **每次 update 都会重新构建镜像**，确保代码最新
4. **端口 3000 不要被占用**

---

## 🆘 故障排查

### 容器启动失败
```bash
# 查看详细日志
docker-compose logs

# 查看容器状态
docker ps -a
```

### 端口被占用
```bash
# 查找占用进程
netstat -ano | findstr :3000

# 停止当前服务
stop.bat
```

### 构建失败
- 检查网络连接
- 检查 Docker 是否运行
- 查看错误日志

---

**简单稳定，开箱即用！** 🎉


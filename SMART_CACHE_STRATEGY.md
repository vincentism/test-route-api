# 智能缓存策略文档

## 概述

这个系统实现了基于用户类型的智能 CDN 缓存策略，允许你为不同类型的访客提供不同的缓存体验。

## 核心特性

### 🎯 用户类型自动识别

系统会自动识别以下 4 种用户类型：

1. **爬虫 (bot)** - 搜索引擎机器人（Google、Bing 等）
2. **普通用户 (normal)** - 普通访客
3. **登录用户 (authenticated)** - 已认证用户
4. **预览模式 (preview)** - 内容预览/管理员

### 📊 缓存策略

| 用户类型 | CDN缓存 | 缓存时长 | Cache-Control | 说明 |
|---------|---------|----------|---------------|------|
| **爬虫** | ✅ 强缓存 | 1小时 | `public, s-maxage=3600` | SEO优化，最长缓存 |
| **普通用户** | ✅ 中等缓存 | 5分钟 | `public, s-maxage=300` | 平衡性能和实时性 |
| **登录用户** | ❌ 短缓存 | 1分钟 | `private, max-age=60` | 个性化内容 |
| **预览模式** | ❌ 不缓存 | 0 | `no-cache, no-store` | 实时内容 |

## 使用方法

### 1. 默认使用（已自动配置）

系统已在 `middleware.ts` 中自动启用，**无需额外配置**。所有页面都会根据访客类型自动应用相应的缓存策略。

### 2. 预览模式

有两种方式启用预览模式：

#### 方式 A: URL 查询参数

```
https://yoursite.com/novel/123?preview=true
```

#### 方式 B: HTTP 请求头

```bash
curl -H "X-Preview-Mode: true" https://yoursite.com/novel/123
```

### 3. 检查当前缓存策略

查看响应头中的以下字段：

```bash
X-User-Type: bot              # 识别的用户类型
X-Bot-Detected: true          # 是否为爬虫
X-Cache-TTL: 3600             # 缓存时长（秒）
X-Cache-Description: ...      # 策略描述（开发模式）
X-Device-Type: mobile/desktop # 设备类型
```

## 技术实现

### 爬虫识别

系统会检测以下爬虫：

```typescript
// 主要搜索引擎
- Googlebot
- Bingbot  
- Baiduspider
- Yandexbot
- DuckDuckBot

// 社交媒体
- Facebot (Facebook)
- Twitterbot

// 其他
- Yahoo Slurp
- Sogou
- Alexa (ia_archiver)
```

### 登录用户识别

系统会检查：
- `Authorization` 请求头
- Cookie 中的 `auth-token`

### 缓存变体 (Vary Header)

CDN 会基于以下维度缓存不同版本：
- **User-Agent** - 桌面版 vs 移动版
- **Accept-Language** - 不同语言
- **Accept-Encoding** - 压缩格式

这意味着：
- **移动端用户** 和 **桌面端用户** 会缓存不同的页面
- **不同语言** 的用户会缓存不同的页面
- **同一爬虫的重复访问** 会直接从 CDN 返回

## 性能优化

### SEO 优化

- 搜索引擎爬虫获得 **1 小时强缓存**
- 减少服务器负载，加快爬取速度
- 提高搜索引擎友好度

### 用户体验

- 普通用户获得 **5 分钟中等缓存**
- 在性能和实时性之间取得平衡
- `stale-while-revalidate` 确保后台更新

### 开发调试

开发模式下，响应头会包含额外信息：

```
X-Cache-TTL: 300
X-Cache-Description: 普通用户：中等CDN缓存
```

## 自定义配置

### 修改缓存策略

编辑 `src/lib/cache-strategy.ts`:

```typescript
export function getCacheStrategy(userType: UserType): CacheStrategy {
  const strategies: Record<UserType, CacheStrategy> = {
    bot: {
      ttl: 3600,  // 改为 2 小时: 7200
      cacheControl: 'public, s-maxage=3600',
      // ...
    },
    // ...
  };
}
```

### 添加自定义爬虫

```typescript
export function isCrawlerBot(userAgent: string): boolean {
  const botPatterns = [
    'googlebot',
    'your-custom-bot',  // 添加这里
  ];
}
```

### 添加登录检测

```typescript
export function getUserType(headers: Headers): UserType {
  // 自定义登录检测逻辑
  const customAuth = headers.get('x-your-auth');
  if (customAuth) {
    return 'authenticated';
  }
  // ...
}
```

## 监控与调试

### 1. 查看实时缓存状态

```bash
curl -I https://yoursite.com/novel/123
```

### 2. 模拟爬虫访问

```bash
curl -I -A "Googlebot/2.1" https://yoursite.com/novel/123
```

### 3. 查看日志（开发模式）

页面加载时会在控制台输出：

```
[Cache Strategy] /novel/123 {
  userType: 'bot',
  cdnCache: true,
  ttl: '3600s',
  description: 'SEO优化：长时间CDN缓存'
}
```

## CDN 配置建议

### Vercel

```json
{
  "headers": [
    {
      "source": "/:path*",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, s-maxage=3600, stale-while-revalidate=7200"
        }
      ]
    }
  ]
}
```

### Cloudflare

在 Cloudflare Dashboard:
1. 启用 "Cache Everything" 页面规则
2. 设置 "Edge Cache TTL" 为 1 小时
3. 启用 "Cache by Device Type"

### Nginx

```nginx
location / {
  proxy_cache_key "$scheme$request_method$host$request_uri$http_user_agent";
  proxy_cache_valid 200 60m;
  proxy_cache_use_stale error timeout updating;
}
```

## 常见问题

### Q: 为什么我修改了内容，爬虫还是看到旧内容？

A: 使用预览模式查看：`?preview=true`，或等待缓存过期（最多1小时）。

### Q: 如何为特定页面禁用缓存？

A: 在页面组件中设置：

```typescript
export const dynamic = 'force-dynamic';
export const revalidate = 0;
```

### Q: 移动端和桌面端共享缓存吗？

A: 不共享。`Vary: User-Agent` 确保不同设备缓存不同版本。

### Q: 如何清除 CDN 缓存？

A: 根据你的 CDN 提供商：
- **Vercel**: 自动清除，或使用 `vercel purge`
- **Cloudflare**: Dashboard → Caching → Purge Everything

## 性能指标

预期性能提升：

- **爬虫访问**: ~95% CDN 命中率，响应时间 < 50ms
- **普通用户**: ~80% CDN 命中率，响应时间 < 100ms
- **服务器负载**: 减少 60-80%
- **SEO 评分**: 提升 10-20 分（Google PageSpeed）

## 更新日志

### v1.0.0 (2025-10-10)

- ✅ 实现用户类型自动识别
- ✅ 支持 4 种缓存策略
- ✅ 集成到 middleware
- ✅ 添加预览模式
- ✅ 支持移动/桌面分离缓存


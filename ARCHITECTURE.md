# 小说阅读网站架构设计

## 概述

本项目采用 Next.js 15 + TypeScript 构建，支持PC端和移动端双端适配，使用ISG（增量静态生成）和CDN缓存策略。

## 核心特性

- 🎯 **双端适配**: 同一URL，根据设备类型渲染不同页面
- ⚡ **ISG支持**: 增量静态生成，支持CDN缓存
- 🔄 **动态路由**: 支持小说详情页等动态路由
- 📱 **响应式设计**: 移动端和PC端完全不同的UI体验
- 🚀 **性能优化**: 服务端渲染 + 静态生成 + CDN缓存

## 文件结构

```
src/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # 首页
│   ├── novel/[id]/page.tsx       # 小说详情页（动态路由）
│   ├── layout.tsx                # 根布局
│   └── globals.css               # 全局样式
├── components/                   # 组件库
│   ├── layout/                   # 布局组件
│   │   ├── BaseLayout.tsx        # 基础布局
│   │   └── Header.tsx            # 头部组件
│   ├── home/                     # 首页相关组件 
│   │   ├── HomePage.tsx          # 首页主组件
│   │   ├── MobileHomePage.tsx    # 移动端首页
│   │   ├── DesktopHomePage.tsx   # PC端首页
│   │   ├── sections/             # 首页各个区域
│   │   │   ├── TrendingSection.tsx
│   │   │   ├── CategorySection.tsx
│   │   │   └── AllNovelSection.tsx
│   │   └── components/           # 首页子组件
│   │       └── PromoBanner.tsx
│   └── novel/                    # 小说相关组件
│       ├── NovelDetailPage.tsx   # 小说详情页主组件
│       ├── MobileNovelDetail.tsx # 移动端详情页
│       └── DesktopNovelDetail.tsx # PC端详情页
├── lib/                          # 工具库
│   ├── device-detection.ts       # 设备检测
│   ├── isg-config.ts            # ISG配置
│   ├── cdn-cache.ts             # CDN缓存工具
│   ├── api-client.ts            # API客户端
│   ├── config-service.ts        # 配置服务
│   └── token-manager.ts         # Token管理
├── types/                        # 类型定义
│   └── api.ts                   # API类型
└── middleware.ts                 # 中间件
```

## 架构设计

### 1. 设备检测策略

```typescript
// 服务端检测User-Agent
const deviceInfo = getDeviceFromHeaders(headers);
// 根据设备类型渲染不同组件
<HomePage deviceType={deviceInfo.type} />
```

### 2. 双端适配方案

- **统一URL**: 同一URL根据设备类型渲染不同内容
- **组件分离**: 移动端和PC端使用完全不同的组件
- **样式隔离**: 通过Tailwind CSS类名区分不同设备样式

### 3. ISG + CDN缓存策略

```typescript
// 页面级别配置
export const revalidate = getRevalidateTime('home');

// 中间件添加缓存头
addCacheHeaders(response, pageType, deviceType);
```

### 4. 动态路由支持

```typescript
// 生成静态参数
export async function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }];
}

// 重新验证配置
export const revalidate = getRevalidateTime('novel');
```

## 部署和缓存策略

### CDN缓存配置

| 页面类型 | 缓存时间 | 重新验证时间 | 说明 |
|---------|---------|-------------|------|
| 首页 | 1小时 | 2小时 | 内容更新频繁 |
| 小说详情 | 2小时 | 4小时 | 内容相对稳定 |
| 分类页 | 30分钟 | 1小时 | 中等更新频率 |

### 缓存键策略

- **Vary头**: `User-Agent, Accept-Encoding`
- **设备区分**: 移动端和PC端使用不同的缓存键
- **版本控制**: 通过ETag支持条件请求

## 开发指南

### 添加新页面

1. 在 `src/app/` 下创建页面文件
2. 在 `src/components/` 下创建对应的组件
3. 分别创建移动端和PC端组件
4. 在页面中根据设备类型渲染不同组件

### 添加新组件

1. 创建基础组件
2. 创建移动端和PC端变体
3. 在主组件中根据设备类型条件渲染

### 配置ISG

1. 在页面文件中添加 `revalidate` 配置
2. 实现 `generateStaticParams` 函数
3. 在 `src/lib/isg-config.ts` 中配置缓存时间

## 性能优化

- **服务端渲染**: 首屏快速加载
- **静态生成**: 预生成常用页面
- **CDN缓存**: 减少服务器负载
- **代码分割**: 按需加载组件
- **图片优化**: 使用Next.js Image组件

## 注意事项

1. **设备检测**: 确保在服务端正确检测设备类型
2. **缓存策略**: 合理配置不同页面的缓存时间
3. **SEO优化**: 确保搜索引擎能正确索引不同设备版本
4. **性能监控**: 监控不同设备的加载性能

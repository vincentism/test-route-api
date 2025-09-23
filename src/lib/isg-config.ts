/**
 * ISG (Incremental Static Generation) 配置
 * 用于配置静态生成和重新验证策略
 */

export const ISG_CONFIG = {
  // 重新验证时间（秒）
  revalidate: {
    // 首页重新验证时间
    home: 3600, // 1小时
    // 小说详情页重新验证时间
    novel: 7200, // 2小时
    // 分类页重新验证时间
    category: 1800, // 30分钟
    // 搜索页重新验证时间
    search: 300, // 5分钟
  },
  
  // 静态生成配置
  generate: {
    // 预生成的小说ID数量
    novelIds: 100,
    // 预生成的分类页数量
    categoryPages: 20,
  },
  
  // CDN缓存配置
  cdn: {
    // 缓存时间（秒）
    cacheTime: 86400, // 24小时
    // 不同页面的缓存策略
    pages: {
      home: {
        cacheTime: 3600, // 1小时
        staleWhileRevalidate: 7200, // 2小时
      },
      novel: {
        cacheTime: 7200, // 2小时
        staleWhileRevalidate: 14400, // 4小时
      },
      category: {
        cacheTime: 1800, // 30分钟
        staleWhileRevalidate: 3600, // 1小时
      },
    },
  },
} as const;

/**
 * 获取页面的重新验证时间
 */
export function getRevalidateTime(pageType: keyof typeof ISG_CONFIG.revalidate): number {
  return ISG_CONFIG.revalidate[pageType];
}

/**
 * 获取CDN缓存配置
 */
export function getCDNConfig(pageType: keyof typeof ISG_CONFIG.cdn.pages) {
  return ISG_CONFIG.cdn.pages[pageType];
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 启用 standalone 模式以优化 Docker 镜像大小
  output: 'standalone',
  runtime: 'nodejs',

  async rewrites() {
    return [
      // 兼容 /sitemap-xx.xml 和 /sitemap-xx -> /api/sitemap/xx
      { source: '/sitemap-:locale.xml', destination: '/api/sitemap/:locale' },
      { source: '/sitemap-:locale', destination: '/api/sitemap/:locale' },
      // home sitemap
      { source: '/sitemap-home.xml', destination: '/api/sitemap/home' },
    ];
  },

  images: {
    domains: ['localhost', '127.0.0.1', 'novel.tentoostorage.com','cos.ficspire.com','static.novellairs.com'],
    // 确保本地静态资源可以正常加载
    unoptimized: false,
  },

  // 开启 source maps 用于调试生产构建
  productionBrowserSourceMaps: false,

  // 开发时禁用代码压缩和混淆，方便调试
  ...(process.env.NODE_ENV === 'production' && process.env.DEBUG === 'true' ? {
    webpack: (config, { dev }) => {
      // 生产环境调试模式
      if (!dev) {
        config.optimization.minimize = false;
      }
      return config;
    },
  } : {}),

  /* config options here */
  // 移除内置 i18n 配置，使用自定义中间件处理国际化
};

export default nextConfig;

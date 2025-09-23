import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ['localhost', '127.0.0.1', 'novel.tentoostorage.com'],
    // 确保本地静态资源可以正常加载
    unoptimized: false,
  },
  /* config options here */
  // 移除内置 i18n 配置，使用自定义中间件处理国际化
};

export default nextConfig;

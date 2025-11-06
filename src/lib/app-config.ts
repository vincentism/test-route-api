/**
 * 全局应用配置
 * 包含应用的基本信息、客户端配置等关键信息
 */

import { AppConfig } from '@/types/api';
import { PlatformType } from '@/types/device';

/**
 * 默认应用配置
 */
export const appConfig: AppConfig = {
  // 应用基本信息
  appName: 'FicSpire',
  logo: 'icons/fs_logo.webp',
  appVersion: '1.0.0',
  appDescription: 'A modern novel reading platform with SEO optimization',
  
  // 客户端标识信息
  clientId: process.env.NEXT_PUBLIC_CLIENT_ID || 'default-client-id',
  appId: process.env.NEXT_PUBLIC_APP_ID || 'com.novelstory.novefic',
  android: {
    packageName: 'com.novelstory.novefic',
    scheme: 'novelreader',
    logo: 'icons/nf_logo.webp',
    appId: '4100000',
    appName: 'NoveFic',
    storeUrl: 'https://play.google.com/store/apps/details?id=com.novelstory.novefic',
    marketUrl: 'market://details?id=com.novelstory.novefic'
  },
  ios: {
    packageName: 'com.novelstory.ficspire',
    scheme: 'novelreader',
    logo: 'icons/fs_logo.webp',
    openApp: 'ficspire://app/',
    appId: '4100001',
    appName: 'FicSpire',
    storeUrl: 'https://apps.apple.com/app/id6748422857',
    marketUrl: 'itms-apps://itunes.apple.com/app/id6748422857'
  },
  // 环境配置
  environment: (process.env.NODE_ENV as 'development' | 'staging' | 'production') || 'development',
  
  // API 配置
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.novelreader.com',
  apiTimeout: 30000,
  
  // 缓存配置
  cacheEnabled: process.env.NEXT_PUBLIC_CACHE_ENABLED !== 'false',
  cacheTTL: 4 * 60 * 60 * 1000, // 4小时
  
  // 主题配置
  theme: {
    primaryColor: '#C74AFC',
    secondaryColor: '#8454FD',
    backgroundColor: '#FFFFFF',
    textColor: '#1F2937',
  },
};

export enum SeoPageType {
  HOME = 0, // 首页
  HOME_COLUMN = 1, // 栏目详情
  NOVEL_DETAIL = 2, // 小说详情
  CHAPTER_DETAIL = 3, // 章节详情
}

/**
 * 根据设备信息获取平台配置
 * @param deviceInfo 设备信息，包含 type 和 platform
 * @returns 对应的平台配置
 * 
 * 规则：
 * - Desktop: 使用 iOS 配置
 * - Mobile iOS: 使用 iOS 配置
 * - Mobile Android: 使用 Android 配置
 * - Mobile 其他: 默认使用 iOS 配置
 */
export function getPlatformConfig(deviceInfo: { type: 'mobile' | 'desktop'; platform?: PlatformType }) {
  // Desktop 统一使用 iOS 配置
  if (deviceInfo.type === 'desktop') {
    return appConfig.ios;
  }
  
  // Mobile 根据具体平台选择配置
  if (deviceInfo.type === 'mobile') {
    switch (deviceInfo.platform) {
      case 'ios':
        return appConfig.ios;
      case 'android':
        return appConfig.android;
      default:
        // 未知平台默认使用 iOS 配置
        return appConfig.ios;
    }
  }
  
  // 兜底返回 iOS 配置
  return appConfig.ios;
}




import { NextRequest, NextResponse } from 'next/server';
import { Locale } from './i18n';
import { getCDNConfig } from './isg-config';

/**
 * CDN缓存工具
 * 用于设置适当的缓存头
 */

export interface CacheHeaders {
  'Cache-Control': string;
  'CDN-Cache-Control': string;
  'Vary': string;
}

/**
 * 生成缓存头
 */
export function generateCacheHeaders(
  pageType: 'home' | 'novel' | 'category',
  deviceType: 'mobile' | 'desktop',
  locale?: Locale
): CacheHeaders {
  const config = getCDNConfig(pageType);
  
  // 根据语言调整缓存策略
  const cacheTime = locale && locale !== 'en' ? Math.floor(config.cacheTime * 0.8) : config.cacheTime;
  
  return {
    'Cache-Control': `public, max-age=${cacheTime}, s-maxage=${cacheTime}, stale-while-revalidate=${config.staleWhileRevalidate}`,
    'CDN-Cache-Control': `public, max-age=${cacheTime}`,
    'Vary': `User-Agent, Accept-Encoding, Accept-Language${locale ? `, X-Locale` : ''}`,
  };
}

/**
 * 为响应添加缓存头
 */
export function addCacheHeaders(
  response: NextResponse,
  pageType: 'home' | 'novel' | 'category',
  deviceType: 'mobile' | 'desktop',
  locale?: Locale
): NextResponse {
  const headers = generateCacheHeaders(pageType, deviceType, locale);
  
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  
  return response;
}

/**
 * 检查是否应该从缓存中获取
 */
export function shouldUseCache(request: NextRequest): boolean {
  const cacheControl = request.headers.get('cache-control');
  const ifNoneMatch = request.headers.get('if-none-match');
  
  // 如果有条件请求头，说明客户端支持缓存
  return !!(cacheControl || ifNoneMatch);
}

/**
 * 生成ETag
 */
export function generateETag(content: string, deviceType: string): string {
  // 简单的ETag生成，实际项目中应该使用更复杂的算法
  const hash = Buffer.from(content + deviceType).toString('base64');
  return `"${hash}"`;
}

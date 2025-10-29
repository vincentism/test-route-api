import { NextRequest, NextResponse } from 'next/server';
import { getCacheStrategy, getUserType, isCrawlerBot } from './cache-strategy';
import { Locale } from './i18n';
import { getCDNConfig } from './isg-config';

/**
 * CDN缓存工具
 * 用于设置适当的缓存头，支持根据用户类型智能调整缓存策略
 */

export interface CacheHeaders {
  'Cache-Control': string;
  'CDN-Cache-Control': string;
  'Vary': string;
}

/**
 * 生成缓存头（智能版本 - 根据用户类型调整）
 */
export function generateCacheHeaders(
  pageType: 'home' | 'novel' | 'category',
  deviceType: 'mobile' | 'desktop',
  locale?: Locale,
  requestHeaders?: Headers
): CacheHeaders {
  // 如果提供了请求头，使用智能缓存策略
  if (requestHeaders) {
    const userType = getUserType(requestHeaders);
    const strategy = getCacheStrategy(userType);

    // 根据页面类型微调缓存时间
    const config = getCDNConfig(pageType);
    let adjustedTTL = strategy.ttl;

    // 对于小说详情页，爬虫可以缓存更长时间
    if (pageType === 'novel' && userType === 'bot') {
      adjustedTTL = Math.max(strategy.ttl, config.cacheTime);
    }

    // 根据语言调整（非英语内容略短缓存）
    if (locale && locale !== 'en') {
      adjustedTTL = Math.floor(adjustedTTL * 0.8);
    }

    // 根据用户类型返回不同的缓存控制
    const cacheControl = userType === 'bot' || userType === 'normal'
      ? `public, s-maxage=${adjustedTTL}, stale-while-revalidate=${adjustedTTL * 2}`
      : strategy.cacheControl;

    return {
      'Cache-Control': cacheControl,
      'CDN-Cache-Control': strategy.cdnCache ? `public, max-age=${adjustedTTL}` : 'no-cache',
      'Vary': 'User-Agent, Accept-Encoding, Accept-Language',
    };
  }

  // 回退到原有的静态配置
  const config = getCDNConfig(pageType);
  const cacheTime = locale && locale !== 'en' ? Math.floor(config.cacheTime * 0.8) : config.cacheTime;

  return {
    'Cache-Control': `public, max-age=${cacheTime}, s-maxage=${cacheTime}, stale-while-revalidate=${config.staleWhileRevalidate}`,
    'CDN-Cache-Control': `public, max-age=${cacheTime}`,
    'Vary': `User-Agent, Accept-Encoding, Accept-Language${locale ? `, X-Locale` : ''}`,
  };
}

/**
 * 为响应添加缓存头（支持智能缓存策略）
 */
export function addCacheHeaders(
  response: NextResponse,
  pageType: 'home' | 'novel' | 'category',
  deviceType: 'mobile' | 'desktop',
  locale?: Locale,  
  requestHeaders?: Headers
): NextResponse {
  const headers = generateCacheHeaders(pageType, deviceType, locale, requestHeaders);

  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  // 添加额外的调试和优化头
  if (requestHeaders) {
    const userType = getUserType(requestHeaders);
    const userAgent = requestHeaders.get('user-agent') || '';

    response.headers.set('X-User-Type', userType);
    response.headers.set('X-Device-Type', deviceType);

    if (isCrawlerBot(userAgent)) {
      response.headers.set('X-Bot-Detected', 'true');
    }

    // 帮助调试
    if (process.env.NODE_ENV === 'development') {
      const strategy = getCacheStrategy(userType);
      console.log(strategy.description);
      
      response.headers.set('X-Cache-TTL', strategy.ttl.toString());
      // 将中文描述编码为 Base64 以避免 HTTP 头字符限制
      response.headers.set('X-Cache-Description', Buffer.from(strategy.description, 'utf8').toString('base64'));
    }
  }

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

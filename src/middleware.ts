import { addCacheHeaders } from '@/lib/cdn-cache';
import { configService } from '@/lib/config-service';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { detectUserLocale, getCountryByLocale, getDefaultLocale, getSupportedLocales, isValidLocale, updateLocaleConfig, isRTL } from '@/lib/i18n';
import { NextRequest, NextResponse } from 'next/server';
import { formatRoutePath } from '@/lib/util';
import { SeoPageType } from '@/lib/app-config';

/**
 * 根据国家代码获取时区
 */
function getTimezoneByCountry(country: string): string {
  const timezoneMap: Record<string, string> = {
    'US': 'America/New_York',
    'PL': 'Europe/Warsaw',
    'DE': 'Europe/Berlin',
    'FR': 'Europe/Paris',
    'ES': 'Europe/Madrid',
    'IT': 'Europe/Rome',
    'PT': 'Europe/Lisbon',
    'RU': 'Europe/Moscow',
    'SA': 'Asia/Riyadh',
    'BG': 'Europe/Sofia',
    'CZ': 'Europe/Prague',
    'DK': 'Europe/Copenhagen',
    'GR': 'Europe/Athens',
    'IL': 'Asia/Jerusalem',
    'HR': 'Europe/Zagreb',
    'HU': 'Europe/Budapest',
    'NL': 'Europe/Amsterdam',
    'NO': 'Europe/Oslo',
    'RO': 'Europe/Bucharest',
    'TH': 'Asia/Bangkok',
    'TR': 'Europe/Istanbul',
    'UA': 'Europe/Kiev',
    'VN': 'Asia/Ho_Chi_Minh',
  };
  return timezoneMap[country] || 'UTC';
}

/**
 * 检查并重定向旧格式的 URL 到新格式
 * 逻辑：检查最后两个段是否为 title_id 格式，根据路径类型确定 SeoPageType
 */
function checkAndRedirectOldFormat(pathname: string, request: NextRequest): NextResponse | null {
  // 先解码 URL
  const decodedPathname = decodeURIComponent(pathname);
  const segments = decodedPathname.split('/').filter(Boolean);
  
  // 至少需要 3 个段：locale/type/content
  if (segments.length < 3) return null;
  
  // 获取最后两个段
  const lastTwoSegments = segments.slice(-2);
  let needsRedirect = false;
  const newSegments = [...segments];
  
  // 检查最后两个段是否有 title_id 格式
  for (let i = 0; i < lastTwoSegments.length; i++) {
    const segment = lastTwoSegments[i];
    const segmentIndex = segments.length - lastTwoSegments.length + i;
    
    // 检查是否是 title_id 格式（用正则匹配 _数字 的格式）
    const match = segment.match(/^(.+)_(\d+)$/);
    if (match) {
      const [, title, id] = match;
      
      // 确保 title 不为空
      if (title) {
        // 根据路径类型确定 SeoPageType
        let seoPageType: SeoPageType;
        
        if (segments[1] === 'stories') {
          // /stories/ 栏目详情
          seoPageType = SeoPageType.HOME_COLUMN;
        } else if (segments[1] === 'novel') {
          // /novel/ 小说或章节详情
          // 根据段数判断：3段是小说，4+段是章节
          seoPageType = segments.length === 3 ? SeoPageType.NOVEL_DETAIL : SeoPageType.CHAPTER_DETAIL;
        } else {
          // 其他类型跳过
          continue;
        }
        
        // 用 formatRoutePath 生成正确格式
        const correctFormat = formatRoutePath(title, id, seoPageType);
        
        // 如果格式不同，需要重定向
        if (segment !== correctFormat) {
          newSegments[segmentIndex] = correctFormat;
          needsRedirect = true;
        }
      }
    }
  }
  
  if (needsRedirect) {
    const newPath = '/' + newSegments.join('/');
    const redirectUrl = new URL(newPath, request.url);
    redirectUrl.search = request.nextUrl.search;
    
    return NextResponse.redirect(redirectUrl, { status: 301 });
  }
  
  return null;
}

export async function middleware(request: NextRequest) {
  // 允许 sitemap.xml 和 robots.txt 直接通过
  const pathname = request.nextUrl.pathname;

  // 检测设备类型
  const deviceInfo = getDeviceFromHeaders(request.headers);

  // 获取内容语言配置
  let config;
  try {
    config = await configService.getConfig(request.nextUrl.searchParams.get('forceRefresh') === 'true');
    // 更新语言配置
    updateLocaleConfig(config.langList);
  } catch (error) {
    console.error('Failed to load config in middleware:', error);
    // 如果配置加载失败，使用默认配置（已经在 i18n.ts 中设置）
    // 这里不需要额外处理，因为 updateLoca
  }

  // 允许 sitemap 和 robots.txt 等文件直接通过
  if (
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname.startsWith('/sitemap-') && pathname.endsWith('.xml') ||
    request.url.includes('yandex_93e53508c542cf17.html') ||
    request.url.includes('BingSiteAuth.xml') ||
    request.url.includes('google41f2502320f51c69.html')
  ) {
    return NextResponse.next();
  }

  // 检测语言
  const supportedLocales = getSupportedLocales();
  const pathnameIsMissingLocale = supportedLocales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  // 如果路径缺少语言代码，重定向到带语言代码的URL
  if (pathnameIsMissingLocale) {
    const userLocale = detectUserLocale(request.headers.get('accept-language'));
    const redirectUrl = new URL(`/${userLocale}${pathname}`, request.url);
    return NextResponse.redirect(redirectUrl);
  }

  // 提取语言代码
  const pathSegments = pathname.split('/');
  const locale = pathSegments[1];

  // 验证语言代码
  if (!isValidLocale(locale)) {
    const defaultLocale = getDefaultLocale();
    const redirectUrl = new URL(`/${defaultLocale}${pathname}`, request.url);
    return NextResponse.redirect(redirectUrl);
  }

  // 检查并重定向旧格式的 URL
  // const redirectResponse = checkAndRedirectOldFormat(pathname, request);
  // if (redirectResponse) {
  //   return redirectResponse;
  // }

  // 🎯 Middleware 统一设置所有需要的 headers
  // 这样 Node.js Runtime 可以直接读取，避免重复计算
  const requestHeaders = new Headers(request.headers);

  // 1. 设置语言相关 headers
  requestHeaders.set('x-locale', locale);
  const country = getCountryByLocale(locale);
  requestHeaders.set('x-country', country);
  requestHeaders.set('x-timezone', getTimezoneByCountry(country));
  // 设置 RTL 标记
  const isRtl = isRTL(locale as any);
  requestHeaders.set('x-is-rtl', isRtl ? 'true' : 'false');
  // 设置完整路径用于 canonical URL
  requestHeaders.set('x-pathname', pathname);

  // 2. 🔑 如果 Edge Runtime 已经获取了 token，通过 header 传递
  // if (config) {
  //   try {
  //     const token = await apiClient.getValidToken();
  //     if (token) {
  //       requestHeaders.set('x-device-token', token);
  //     }
  //   } catch {
  //     console.warn('⚠️ Middleware获取token失败，将由Node.js Runtime处理登录');
  //     // 忽略错误，让 Node.js Runtime 自己登录
  //   }
  // }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // 根据路径确定页面类型
  let pageType: 'home' | 'novel' | 'category' = 'home';3
  if (pathname.includes('/novel/')) {
    pageType = 'novel';
  } else if (pathname.includes('/category/')) {
    pageType = 'category';
  }

  // 🎯 智能缓存策略：根据用户类型动态调整缓存头
  // 传入原始请求头，让缓存系统识别用户类型（爬虫/普通用户/登录用户/预览）
  addCacheHeaders(response, pageType, deviceInfo.type, locale, request.headers);

  // 添加设备类型和语言到响应头，用于调试和 SEO
  
  response.headers.set('X-Locale', locale);
  // 设置 Content-Language 响应头（重要的 SEO 信号）
  response.headers.set('Content-Language', locale);
  // 设置 RTL 方向标记
  if (isRtl) {
    response.headers.set('X-Text-Direction', 'rtl');
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|.*\\.xml|.*\\.png|.*\\.webp|.*\\.jpg|.*\\.jpeg|.*\\.gif|.*\\.svg|.*\\.ico|.*\\.css|.*\\.js|.*\\.woff|.*\\.woff2|.*\\.ttf|.*\\.eot).*)',
  ],
};

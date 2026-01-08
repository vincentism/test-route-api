import { addCacheHeaders } from '@/lib/cdn-cache';
import { configService } from '@/lib/config-service';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { detectUserLocale, getCountryByLocale, getDefaultLocale, getSupportedLocales, isValidLocale, updateLocaleConfig, isRTL } from '@/lib/i18n';
import { NextRequest, NextResponse } from 'next/server';
import { generateCrawlerResponse } from '@/lib/crawler-response';
const isPro = process.env.NODE_ENV === 'production';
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

export async function proxy(request: NextRequest) {
  // 允许 sitemap.xml 和 robots.txt 直接通过
  const pathname = request.nextUrl.pathname;
  const userAgent = request.headers.get('user-agent') || '';
  console.log('eo-pages-host', request.headers.get('eo-pages-host'));
  console.log('host', request.headers.get('host'));

  // 🚀 优先处理社交分享爬虫请求 - 返回轻量级SEO响应
  const crawlerResponse = await generateCrawlerResponse(request);
  if (crawlerResponse) {
    return crawlerResponse;
  }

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

  // 检测设备类型
  const deviceInfo = getDeviceFromHeaders(request.headers);

  // 允许 sitemap 和 robots.txt 等文件直接通过
  if (
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname.startsWith('/sitemap-') ||
    request.url.includes('yandex_93e53508c542cf17.html') ||
    request.url.includes('BingSiteAuth.xml') ||
    request.url.includes('google41f2502320f51c69.html')
  ) {
    return NextResponse.next();
  }

  // =========================
  // 特殊处理首页 `/`
  // 首页不再做 302 重定向，而是直接用一个语言渲染
  // =========================
  // if (pathname === '/') {
  //   const userLocale = detectUserLocale(request.headers.get('accept-language'));

  //   const requestHeaders = new Headers(request.headers);
  //   const country = getCountryByLocale(userLocale);
  //   const isRtl = isRTL(userLocale as any);

  //   // 设置给后端使用的 header
  //   requestHeaders.set('x-locale', userLocale);
  //   requestHeaders.set('x-country', country);
  //   requestHeaders.set('x-timezone', getTimezoneByCountry(country));
  //   requestHeaders.set('x-is-rtl', isRtl ? 'true' : 'false');
  //   requestHeaders.set('x-pathname', pathname);

  //   const response = NextResponse.next({
  //     request: {
  //       headers: requestHeaders,
  //     },
  //   });

  //   // 首页 pageType 统一当成 home
  //   addCacheHeaders(response, 'home', deviceInfo.type, userLocale, request.headers);

  //   // SEO & 调试用 header
  //   response.headers.set('X-Locale', userLocale);
  //   response.headers.set('Content-Language', userLocale);
  //   if (isRtl) {
  //     response.headers.set('X-Text-Direction', 'rtl');
  //   }

  //   return response;
  // }

  // 其它路径：仍然按原来逻辑，要求 URL 中带语言前缀
  // 检测语言（来自 pathname）
  const supportedLocales = getSupportedLocales();
  const pathnameIsMissingLocale = supportedLocales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  // 如果路径缺少语言代码，重定向到带语言代码的URL
  if (pathnameIsMissingLocale) {
    const userLocale = detectUserLocale(request.headers.get('accept-language'));
    const redirectUrl = new URL(`/${userLocale}${pathname}`, isPro ? 'https://' + request.headers.get('eo-pages-host') as string : request.url);
    return NextResponse.redirect(redirectUrl);
  }

  // 提取语言代码
  const pathSegments = pathname.split('/');
  const locale = pathSegments[1];

  // 验证语言代码
  if (!isValidLocale(locale)) {
    const defaultLocale = getDefaultLocale();
    const redirectUrl = new URL(`/${defaultLocale}${pathname}`,isPro ? 'https://' + request.headers.get('eo-pages-host') as string : request.url);
    return NextResponse.redirect(redirectUrl);
  }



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
  let pageType: 'home' | 'novel' | 'category' = 'home';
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

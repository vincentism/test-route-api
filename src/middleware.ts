import { addCacheHeaders } from '@/lib/cdn-cache';
import { configService } from '@/lib/config-service';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { detectUserLocale, getDefaultLocale, getSupportedLocales, isValidLocale, updateLocaleConfig } from '@/lib/i18n';
import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // 检测设备类型
  const deviceInfo = getDeviceFromHeaders(request.headers);
  
  // 获取内容语言配置
  let config;
  try {
    config = await configService.getConfig();
    // 更新语言配置
    updateLocaleConfig(config.langList);
  } catch (error) {
    console.error('Failed to load config in middleware:', error);
    // 如果配置加载失败，使用默认配置（已经在 i18n.ts 中设置）
    // 这里不需要额外处理，因为 updateLocaleConfig 只在成功时更新
  }
  
  // 检测语言
  const pathname = request.nextUrl.pathname;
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
  
  // 根据路径确定页面类型
  let pageType: 'home' | 'novel' | 'category' = 'home';
  
  if (pathname.includes('/novel/')) {
    pageType = 'novel';
  } else if (pathname.includes('/category/')) {
    pageType = 'category';
  }
  
  // 添加缓存头（包含语言信息）
  addCacheHeaders(response, pageType, deviceInfo.type, locale);
  
  // 添加设备类型和语言到响应头，用于调试
  response.headers.set('X-Device-Type', deviceInfo.type);
  response.headers.set('X-Locale', locale);
  
  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png|.*\\.webp|.*\\.jpg|.*\\.jpeg|.*\\.gif|.*\\.svg|.*\\.ico|.*\\.css|.*\\.js|.*\\.woff|.*\\.woff2|.*\\.ttf|.*\\.eot).*)'],
};

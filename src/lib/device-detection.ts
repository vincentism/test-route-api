/**
 * 设备检测工具
 * 用于判断当前请求是来自PC还是移动设备
 * 注意：detectDevice 函数只能在服务端使用
 * 客户端请使用 detectClientDevice
 */

import { DeviceInfo, PlatformType } from '@/types/device';

/**
 * 检测设备类型
 * @param userAgent 用户代理字符串
 * @returns 设备信息
 */
export function detectDevice(userAgent: string): DeviceInfo {
  const ua = userAgent.toLowerCase();
  
  // 移动设备检测
  const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;
  const tabletRegex = /ipad|android(?!.*mobile)|tablet/i;
  
  // iOS 设备检测
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  
  // Android 设备检测
  const isAndroid = /android/i.test(ua);
  
  const isMobile = mobileRegex.test(ua);
  const isTablet = tabletRegex.test(ua);
  const isDesktop = !isMobile && !isTablet;
  
  // 为移动设备设置平台类型
  const platform = isIOS ? 'ios' : isAndroid ? 'android' : undefined;
  
  return {
    type: isMobile || isTablet ? 'mobile' : 'desktop',
    platform,
    userAgent: userAgent,
    isMobile,
    isTablet,
    isDesktop,
  };
}

/**
 * 从请求头中获取设备信息
 * @param headers 请求头
 * @returns 设备信息
 */
export function getDeviceFromHeaders(headers: Headers): DeviceInfo {
  const userAgent = headers.get('user-agent') || '';
  return detectDevice(userAgent);
}

/**
 * 从Next.js请求中获取设备信息
 * @param request Next.js请求对象
 * @returns 设备信息
 */
export function getDeviceFromRequest(request: Request): DeviceInfo {
  const userAgent = request.headers.get('user-agent') || '';
  return detectDevice(userAgent);
}

/**
 * 客户端设备检测（浏览器端使用）
 * @returns 是否是 iOS
 */
export function isIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua);
}

/**
 * 客户端设备检测（浏览器端使用）
 * @returns 是否是 Android
 */
export function isAndroid(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return /android/.test(ua);
}

/**
 * 客户端设备检测（浏览器端使用）
 * @returns 平台类型
 */
export function getClientPlatform(): PlatformType | undefined {
  if (typeof window === 'undefined') return undefined;
  if (isIOS()) return 'ios';
  if (isAndroid()) return 'android';
  return undefined;
}

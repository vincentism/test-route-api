/**
 * 设备检测工具
 * 用于判断当前请求是来自PC还是移动设备
 * 注意：此文件只能在服务端使用
 */

import { DeviceInfo } from '@/types/device';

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
  
  const isMobile = mobileRegex.test(ua);
  const isTablet = tabletRegex.test(ua);
  const isDesktop = !isMobile && !isTablet;
  
  return {
    type: isMobile || isTablet ? 'mobile' : 'desktop',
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

/**
 * 设备类型定义
 * 这个文件只包含类型定义，可以在客户端和服务端安全使用
 */

export type DeviceType = 'mobile' | 'desktop';
export type PlatformType = 'ios' | 'android';

export interface DeviceInfo {
  type: DeviceType;
  platform?: PlatformType; // mobile 设备的具体平台：ios 或 android
  userAgent: string;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

/**
 * 设备类型定义
 * 这个文件只包含类型定义，可以在客户端和服务端安全使用
 */

export type DeviceType = 'mobile' | 'desktop';

export interface DeviceInfo {
  type: DeviceType;
  userAgent: string;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

import { DeviceType } from '@/types/device';
import { ReactNode } from 'react';

interface BaseLayoutProps {
  children: ReactNode;
  deviceType: DeviceType;
  className?: string;
}

/**
 * 基础布局组件
 * 根据设备类型提供不同的基础布局
 */
export default function BaseLayout({ 
  children, 
  deviceType, 
  className = '' 
}: BaseLayoutProps) {
  const isMobile = deviceType === 'mobile';
  
  return (
    <div className={`min-h-screen ${isMobile ? 'bg-gray-50' : 'bg-white'} ${className}`}>
      {children}
    </div>
  );
}

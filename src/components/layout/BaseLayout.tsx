'use client';

import { DeviceType } from '@/types/device';
import { ReactNode } from 'react';
import AppDownloadFloating from '../common/AppDownloadFloating';
import { AppPlatform } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import Footer from './Footer';


interface BaseLayoutProps {
  children: ReactNode;
  deviceType: DeviceType;
  className?: string;
  locale?: string;
  platformConfig?: AppPlatform;
  dictionary: Dictionary;
}

/**
 * 基础布局组件
 * 根据设备类型提供不同的基础布局
 */
export default function BaseLayout({
  children, 
  deviceType, 
  className = '',
  locale = 'en',
  platformConfig,
  dictionary
}: BaseLayoutProps) {
  const isMobile = deviceType === 'mobile';
  
  return (
    <>
      <div className={`min-h-screen ${isMobile ? 'bg-gray-50' : 'bg-white'} ${className}`}>
        {children}
      </div>
      
      {/* PC端显示App下载引导浮窗 */}
      {!isMobile && (
        <AppDownloadFloating layout="minimal" locale={locale} platformConfig={platformConfig} dictionary={dictionary} />
      )}
    </> 
  );
}
 
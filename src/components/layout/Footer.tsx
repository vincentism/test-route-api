import { DeviceType } from '@/types/device';
import { Dictionary } from '@/lib/dictionaries';
import DesktopFooter from './DesktopFooter';
import MobileFooter from './MobileFooter';
import { appConfig } from '@/lib/app-config';
import { AppPlatform } from '@/types/api';

interface FooterProps {
  deviceType: DeviceType;
  dictionary: Dictionary;
  locale?: string;
  platformConfig: AppPlatform;
}

/**
 * Footer 组件
 * 根据设备类型渲染不同的 Footer 样式
 * SEO 友好的页脚设计
 */
export default function Footer({ deviceType, dictionary, locale = 'en', platformConfig }: FooterProps) {
  const isMobile = deviceType === 'mobile';
  const iosConfig = appConfig.ios;
  const androidConfig = appConfig.android;

  return isMobile ? (
    <MobileFooter 
      dictionary={dictionary} 
      iosConfig={iosConfig}
      androidConfig={androidConfig}
      locale={locale}
      platformConfig={platformConfig}
    />
  ) : (
    <DesktopFooter 
      dictionary={dictionary} 
      iosConfig={iosConfig}
      androidConfig={androidConfig}
      locale={locale}
      platformConfig={platformConfig}
    />
  );
}


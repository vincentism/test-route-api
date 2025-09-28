import { ConfigData, HomeData, HomeListItem } from '@/types/api';
import { DeviceType } from '@/types/device';
import DesktopHeader from './DesktopHeader';
import MobileHeader from './MobileHeader';

interface HeaderProps {
  deviceType: DeviceType;
  config?: ConfigData | null;
  homeData?: HomeData | null;
  homeList?: HomeListItem[];
  locale: string;
  homeId?: string;
}

/**
 * 头部组件
 * 根据设备类型渲染不同的头部样式
 */
export default function Header({ deviceType, config, homeData, homeList, locale, homeId }: HeaderProps) {
  const isMobile = deviceType === 'mobile';

  return isMobile ? <MobileHeader config={config} homeData={homeData} homeList={homeList} locale={locale} homeId={homeId} /> : <DesktopHeader config={config} homeData={homeData} homeList={homeList} locale={locale} />;
}

import { AppPlatform, ConfigData, HomeData, HomeListItem, NovelItem } from '@/types/api';
import { DeviceType } from '@/types/device';
import { Dictionary } from '@/lib/dictionaries';
import DesktopHeader from './DesktopHeader';
import MobileHeader from './MobileHeader';

interface HeaderProps {
  deviceType: DeviceType;
  config?: ConfigData | null;
  homeData?: HomeData | null;
  homeList?: HomeListItem[];
  locale: string;
  homeId?: string;
  platformConfig: AppPlatform;
  novelData?: NovelItem; // 小说数据，用于传递 sourceCode 和 lang
  dictionary?: Dictionary;
}

/**
 * 头部组件
 * 根据设备类型渲染不同的头部样式
 */
export default function Header({ deviceType, config, homeData, homeList, locale, homeId, platformConfig, novelData, dictionary }: HeaderProps) {
  const isMobile = deviceType === 'mobile';

  return isMobile ? <MobileHeader config={config} homeData={homeData} homeList={homeList} locale={locale} homeId={homeId} platformConfig={platformConfig} novelData={novelData} dictionary={dictionary} /> : <DesktopHeader config={config} homeData={homeData} homeList={homeList} locale={locale} platformConfig={platformConfig} novelData={novelData} dictionary={dictionary} />;
}

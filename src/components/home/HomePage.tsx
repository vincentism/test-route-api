import { ConfigData, HomeData, HomeListItem } from '@/types/api';
import { DeviceType } from '@/types/device';
import { Dictionary } from '@/lib/dictionaries';
import DesktopHomePage from './DesktopHomePage';
import MobileHomePage from './MobileHomePage';

interface HomePageProps {
  deviceType: DeviceType;
  config?: ConfigData | null;
  homeData?: HomeData | null;
  homeList?: HomeListItem[];
  locale: string;
  homeId?: string;
  dictionary?: Dictionary;
}

/**
 * 首页组件
 * 根据设备类型渲染不同的首页内容
 */
export default function HomePage({ deviceType, config, homeData, homeList, locale, homeId, dictionary }: HomePageProps) {
  if (deviceType === 'mobile') {
    return <MobileHomePage config={config} homeData={homeData} homeList={homeList} locale={locale} homeId={homeId} dictionary={dictionary} />;
  }

  return <DesktopHomePage config={config} homeData={homeData} locale={locale} homeList={homeList} homeId={homeId} dictionary={dictionary} />;
}

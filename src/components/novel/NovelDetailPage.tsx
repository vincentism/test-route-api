import { ConfigData, NovelChapterListItem, NovelItem, AppPlatform } from '@/types/api';
import { DeviceType } from '@/types/device';
import { Dictionary } from '@/lib/dictionaries';
import DesktopNovelDetail from './DesktopNovelDetail';
import MobileNovelDetail from './MobileNovelDetail';


export interface NovelDetailPageProps {
  deviceType: DeviceType;
  novel: NovelItem;
  config?: ConfigData | null;
  chapters: NovelChapterListItem[];
  locale: string;
  novelId: string;
  firstChapter: NovelChapterListItem | any;
  platformConfig?: AppPlatform;
  dictionary?: Dictionary;
}

/**
 * 小说详情页组件
 * 根据设备类型渲染不同的详情页内容
 */
export default function NovelDetailPage({ deviceType, novel, chapters, locale, novelId, firstChapter, platformConfig, dictionary }: NovelDetailPageProps) {
  if (deviceType === 'mobile') {
    return <MobileNovelDetail novel={novel} chapters={chapters} locale={locale} novelId={novelId} firstChapter={firstChapter}  dictionary={dictionary} />;
  }

  return <DesktopNovelDetail novel={novel} chapters={chapters} locale={locale} novelId={novelId} firstChapter={firstChapter} platformConfig={platformConfig} dictionary={dictionary} />;
}

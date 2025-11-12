import { NovelChapterListData, NovelChapterListItem, NovelItem, AppPlatform } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import DesktopChapterReader from './DesktopChapterReader';
import MobileChapterReader from './MobileChapterReader';
import { ReaderSettingsProvider } from '@/hooks/useReadingSettings';
import { ReaderSettings } from '@/lib/reader-settings';

interface ChapterReaderPageProps {
    novel: NovelItem;
    chapter: NovelChapterListItem;
    locale: string;
    novelId: string;
    chapterId: string;
    deviceType: 'mobile' | 'desktop';
    chapterList: NovelChapterListData;
    platformConfig?: AppPlatform;
    dictionary?: Dictionary;
    initialReaderSettings: ReaderSettings;
}

/**
 * 章节阅读页面主组件
 * 根据设备类型渲染对应的阅读器
 */
export default function ChapterReaderPage({
    novel,
    chapter,
    locale,
    novelId,
    chapterId,
    deviceType,
    chapterList,
    platformConfig,
    dictionary,
    initialReaderSettings
}: ChapterReaderPageProps) {
    const content = deviceType === 'mobile' ? (
        <MobileChapterReader
            novel={novel}
            chapter={chapter}
            locale={locale}
            novelId={novelId}
            chapterId={chapterId}
            chapterList={chapterList}
            dictionary={dictionary}
        />
    ) : (
        <DesktopChapterReader
            novel={novel}
            chapter={chapter}
            locale={locale}
            novelId={novelId}
            chapterId={chapterId}
            chapterList={chapterList}
            platformConfig={platformConfig}
            dictionary={dictionary}
        />
    );

    return (
        <ReaderSettingsProvider initialSettings={initialReaderSettings}>
            {content}
        </ReaderSettingsProvider>
    );
}

import { NovelChapterListData, NovelChapterListItem, NovelItem, AppPlatform } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import DesktopChapterReader from './DesktopChapterReader';
import MobileChapterReader from './MobileChapterReader';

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
    dictionary
}: ChapterReaderPageProps) {
    if (deviceType === 'mobile') {
        return (
            <MobileChapterReader
                novel={novel}
                chapter={chapter}
                locale={locale}
                novelId={novelId}
                chapterId={chapterId}
                chapterList={chapterList}
                dictionary={dictionary}
            />
        );
    }

    return (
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
}

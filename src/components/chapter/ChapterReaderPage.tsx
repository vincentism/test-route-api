import { NovelChapterListData, NovelChapterListItem, NovelItem } from '@/types/api';
import DesktopChapterReader from './DesktopChapterReader';
import MobileChapterReader from './MobileChapterReader';

interface ChapterReaderPageProps {
    novel: NovelItem;
    chapter: NovelChapterListItem;
    locale: string;
    novelId: string;
    chapterId: string;
    deviceType: 'mobile' | 'desktop';
    chapterList: NovelChapterListData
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
    chapterList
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
        />
    );
}

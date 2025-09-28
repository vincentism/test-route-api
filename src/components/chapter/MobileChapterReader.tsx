import { NovelChapterListData, NovelChapterListItem, NovelItem } from '@/types/api';
import Link from 'next/link';

interface MobileChapterReaderProps {
    novel: NovelItem;
    chapter: NovelChapterListItem;
    locale: string;
    novelId: string;
    chapterId: string;
    chapterList: NovelChapterListData
}

/**
 * 移动端章节阅读器
 */
export default function MobileChapterReader({
    novel,
    chapter,
    locale,
    novelId,
    chapterId,
    chapterList
}: MobileChapterReaderProps) {
    const curChapterIndex = chapterList.list.findIndex(item => item.id === chapter.id);
    const prevChapter = curChapterIndex > 0 ? chapterList.list[curChapterIndex - 1] : null;
    const nextChapter = curChapterIndex !== chapterList.list.length - 1 ? chapterList.list[curChapterIndex + 1] : null;
    return (
        <div className="min-h-screen bg-[#F8F8FA] pb-[6rem]">
            {/* 顶部导航栏 */}
            {/* <div className="bg-white border-b border-[#eee] px-[1.6rem] py-[1.2rem] flex items-center justify-between">
                <Link
                    href={`/${locale}/novel/${novelId}`}
                    className="flex items-center space-x-[0.8rem]"
                >
                    <Icon name="arrowLeft" size={20} color="#333" />
                    <span className="text-[1.4rem] text-[#333] font-medium">返回</span>
                </Link>

                <div className="flex items-center space-x-[1.6rem]">
                    <button className="p-[0.8rem]">
                        <Icon name="bookmark" size={20} color="#666" />
                    </button>
                    <button className="p-[0.8rem]">
                        <Icon name="share" size={20} color="#666" />
                    </button>
                    <button className="p-[0.8rem]">
                        <Icon name="more" size={20} color="#666" />
                    </button>
                </div>
            </div> */}

            {/* 章节标题 */}
            <div className="bg-white px-[1.6rem] py-[1.6rem] border-b border-[#eee]">
                <h1 className="text-[1.8rem] font-bold text-[#333] leading-[2.4rem] mb-[0.8rem]">
                    {chapter?.title}
                </h1>
                <div className="flex items-center justify-between text-[1.2rem] text-[#666]">
                    <span>{novel.title}</span>
                </div>
            </div>

            {/* 章节内容 */}
            <div className="bg-white px-[1.6rem] py-[2rem] min-h-[60vh]">
                <div className="text-[1.6rem] leading-[2.4rem] text-[#333] whitespace-pre-wrap">
                    {chapter?.content || 'loading...'}
                </div>
            </div>

            {/* 底部操作栏 */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#eee]  h-[5rem] flex items-center justify-between">
                {
                    prevChapter ? <Link href={`/${locale}/novel/${novelId}/${prevChapter.title.replaceAll(' ', '-')}_${prevChapter.id}`} className="flex-1 flex items-center h-full  border-r border-[#eee] justify-center">
                        <span className="text-[1.4rem] font-medium">Prev Chapter</span>
                    </Link> : null
                }

                <div className='flex-1 text-center text-[1.4rem]  text-[#FF598A] font-bold'>
                    <span>Download</span>
                </div>

                {
                    nextChapter ? <Link href={`/${locale}/novel/${novelId}/${nextChapter.title.replaceAll(' ', '-')}_${nextChapter.id}`} className="flex-1 flex items-center justify-center  h-full border-l border-[#eee]">
                        <span className="text-[1.4rem] font-medium">Next Chapter</span>
                    </Link> : null
                }
            </div>

            {/* 阅读设置弹窗 - 这里可以后续添加 */}
            <div className="hidden">
                {/* 字体大小、背景色等设置 */}
            </div>
        </div>
    );
}

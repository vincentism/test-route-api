import { NovelChapterListItem, NovelItem } from '@/types/api';
import Link from 'next/link';
import Icon from '../common/Icon';

interface MobileChapterReaderProps {
    novel: NovelItem;
    chapter: NovelChapterListItem;
    locale: string;
    novelId: string;
    chapterId: string;
}

/**
 * 移动端章节阅读器
 */
export default function MobileChapterReader({
    novel,
    chapter,
    locale,
    novelId,
    chapterId
}: MobileChapterReaderProps) {
    return (
        <div className="min-h-screen bg-[#F8F8FA]">
            {/* 顶部导航栏 */}
            <div className="bg-white border-b border-[#eee] px-[1.6rem] py-[1.2rem] flex items-center justify-between">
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
            </div>

            {/* 章节标题 */}
            <div className="bg-white px-[1.6rem] py-[1.6rem] border-b border-[#eee]">
                <h1 className="text-[1.8rem] font-bold text-[#333] leading-[2.4rem] mb-[0.8rem]">
                    {chapter?.title}
                </h1>
                <div className="flex items-center justify-between text-[1.2rem] text-[#666]">
                    <span>{novel.title}</span>
                    <span>第{chapter?.chapterNum}章</span>
                </div>
            </div>

            {/* 章节内容 */}
            <div className="bg-white px-[1.6rem] py-[2rem] min-h-[60vh]">
                <div className="text-[1.6rem] leading-[2.4rem] text-[#333] whitespace-pre-wrap">
                    {chapter?.content || '章节内容加载中...'}
                </div>
            </div>

            {/* 底部操作栏 */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#eee] px-[1.6rem] py-[1.2rem]">
                <div className="flex items-center justify-between">
                    <button className="flex items-center space-x-[0.8rem] px-[1.6rem] py-[1rem] bg-[#F5F5F5] rounded-[0.8rem]">
                        <Icon name="arrowLeft" size={16} color="#666" />
                        <span className="text-[1.4rem] text-[#666]">上一章</span>
                    </button>

                    <div className="flex items-center space-x-[2rem]">
                        <button className="p-[1rem]">
                            <Icon name="bookmark" size={20} color="#666" />
                        </button>
                        <button className="p-[1rem]">
                            <Icon name="settings" size={20} color="#666" />
                        </button>
                        <button className="p-[1rem]">
                            <Icon name="share" size={20} color="#666" />
                        </button>
                    </div>

                    <button className="flex items-center space-x-[0.8rem] px-[1.6rem] py-[1rem] bg-[#FF598A] rounded-[0.8rem]">
                        <span className="text-[1.4rem] text-white font-medium">下一章</span>
                        <Icon name="arrowRight" size={16} color="white" />
                    </button>
                </div>
            </div>

            {/* 阅读设置弹窗 - 这里可以后续添加 */}
            <div className="hidden">
                {/* 字体大小、背景色等设置 */}
            </div>
        </div>
    );
}

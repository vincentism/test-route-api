"use client";
import { NovelChapterListData, NovelChapterListItem, NovelItem } from '@/types/api';
import Link from 'next/link';
import Icon from '../common/Icon';
import { useAppDownload } from '@/hooks/useAppDownload';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';
import { formatRoutePath } from '@/lib/util';
import { SeoPageType } from '@/lib/app-config';

interface Props {
    open: boolean;
    onClose: () => void;
    chapterList: NovelChapterListData;
    currentChapterId: string;
    locale: string;
    novelId: string;
    dictionary?: Dictionary;
    novel: NovelItem;
}

/**
 * 移动端章节目录抽屉 - 从右侧滑出
 * 优化版本：仅显示当前章节周围20条，添加"查看更多"引导按钮
 */
export default function MobileCatalogDrawer({ open, onClose, chapterList, currentChapterId, locale, dictionary, novel,novelId }: Props) {
    const { t } = useTranslation({ dictionary });
    const { handleDownload } = useAppDownload({
        lang: locale,
        sourceCode: novel.code,
    });

    // 找到当前章节索引
    const currentIndex = chapterList.list.findIndex(item => item.id === currentChapterId);
    
    // 计算显示的章节范围：当前章节前后各10条
    const startIndex = Math.max(0, currentIndex - 10);
    const endIndex = Math.min(chapterList.list.length, currentIndex + 10 + 1);
    const displayedChapters = chapterList.list.slice(startIndex, endIndex);
    

    return (
        <>
            <div
                className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />
            <div
                className={`fixed top-0 right-0 bottom-0 z-50 w-[80%] bg-[#FEF3E7] shadow-xl transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                {/* 顶部标题栏 */}
                <div className="h-[5.6rem] px-[1.6rem] flex items-center justify-between border-b border-[#f0e0cc]">
                    <div className="flex items-center space-x-[0.8rem]">
                        <div className="text-[16px] font-semibold text-[#222]">{t('reader.catalog')}</div>
                        <span className="text-[1.2rem] text-[#999]">
                            ({currentIndex + 1}/{novel.lastChapterNum})
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-[0.8rem] leading-none hover:bg-[#f0e0cc] rounded transition-colors"
                    >
                        <Icon name="close" size={20} />
                    </button>
                </div>

                {/* 章节列表 - 可滚动 */}
                <div className="h-[calc(100%-5.6rem)] overflow-y-auto custom-scrollbar px-[1.2rem] py-[1.6rem]">
                    {chapterList.list.map((item: NovelChapterListItem, index: number) => {
                        const isActive = item.id === currentChapterId;
                        const itemIndex = startIndex + index;
                        return (
                            <Link
                                key={item.id}
                                href={`/${locale}/novel/${novelId}/${formatRoutePath(item.title, item.id, SeoPageType.CHAPTER_DETAIL)}`}
                                className={`block px-[1.2rem] py-[1.2rem] rounded-[0.8rem] mb-[0.8rem] transition-all duration-200 ${
                                    isActive
                                        ? 'bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white shadow-lg'
                                        : 'bg-white text-[#333] hover:bg-[#FFE0EA]/50 hover:shadow-sm'
                                }`}
                                onClick={onClose}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0">
                                        <div className="text-[1.4rem] font-semibold line-clamp-1">
                                            {item.title}
                                        </div>
                                        <div className={`text-[1.2rem] mt-[0.4rem] ${
                                            isActive ? 'text-white/90' : 'text-[#999]'
                                        }`}>
                                            Chapter {item.chapterNum || itemIndex + 1}
                                        </div>
                                    </div>
                                    {item.unlockStatus === 0 && !isActive && (
                                        <Icon name="download" size={16} color="#999" className="flex-shrink-0 ml-[0.8rem]" />
                                    )}
                                </div>
                            </Link>
                        );
                    })}

                        <div className="pt-[1.6rem] pb-[0.8rem]">
                            <button
                                onClick={() => {
                                    // onClose();
                                    handleDownload();
                                }}
                                className="w-full h-[4.8rem] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-[1.2rem] flex items-center justify-center space-x-[0.8rem] shadow-lg shadow-pink-200 active:shadow-md transition-all"
                            >
                                <Icon name="download" size={16} color="white" className="rotate-180" />
                                <span className="text-white text-[1.4rem] font-bold">
                                    {t('reader.viewMoreChapters')} ({novel.lastChapterNum - displayedChapters.length}+)
                                </span>
                            </button>
                            <p className="text-center text-[1.2rem] text-[#999] mt-[0.8rem]">
                                {t('reader.viewAllInApp')}
                            </p>
                        </div>
                </div>
            </div>
        </>
    );
}

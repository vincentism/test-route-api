"use client";
import { NovelChapterListData, NovelChapterListItem, NovelItem, AppPlatform } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import Link from 'next/link';
import { useState } from 'react';
import Icon from '../common/Icon';
import ImageWithFallback from '../common/ImageWithFallback';
import QRCode from '../common/QRCode';
import ChapterListDrawer from './drawers/ChapterListDrawer';
import ReadingSettingsDrawer from './drawers/ReadingSettingsDrawer';
import RelatedNovelsDrawer from './drawers/RelatedNovelsDrawer';

interface DesktopChapterReaderProps {
    novel: NovelItem;
    chapter: NovelChapterListItem;
    locale: string;
    novelId: string;
    chapterId: string;
    chapterList: NovelChapterListData;
    platformConfig?: AppPlatform;
    dictionary?: Dictionary;
}

/**
 * PC端章节阅读器 - 全新设计，参考现代阅读平台UI
 */
export default function DesktopChapterReader({
    novel,
    chapter,
    locale,
    novelId,
    chapterList,
    platformConfig
}: DesktopChapterReaderProps) {
    const [activeDrawer, setActiveDrawer] = useState<'chapterList' | 'settings' | 'related' | 'share' | null>(null);

    // 找到当前章节的索引
    const currentChapterIndex = chapterList?.list?.findIndex(c => c.id === chapter.id);
    const prevChapter = currentChapterIndex > 0 ? chapterList?.list?.[currentChapterIndex - 1] : null;
    const nextChapter = currentChapterIndex < (chapterList?.list?.length || 0) - 1 ? chapterList?.list?.[currentChapterIndex + 1] : null;

    // 格式化时间
    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <div className="h-screen  pt-[64px]">
            <div className="flex reader-surface">
                {/* 左侧分享区域 */}
                <div className="w-20 reader-surface border-r border-gray-200 flex flex-col items-center py-8 relative">
                    <div className="space-y-6 sticky top-[71px] pt-6">
                        <div className="text-center">
                            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center mb-2">
                                <Icon name="facebook" size={20} color="white" />
                            </div>
                            <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center mb-2">
                                <Icon name="twitter" size={20} color="white" />
                            </div>
                            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mb-2">
                                <Icon name="whatsapp" size={20} color="white" />
                            </div>
                            <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center mb-2">
                                <Icon name="reddit" size={20} color="white" />
                            </div>
                            <div className="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center">
                                <Icon name="copy" size={20} color="white" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 中间主要内容区域 */}
                <div className="flex-1 max-w-4xl mx-auto px-8 py-8">
                    {/* 面包屑导航 */}
                    <div className="mb-6">
                        <nav className="text-sm text-gray-600">
                            <Link href={`/${locale}`} className="hover:text-pink-600">Home</Link>
                            <span className="mx-2">/</span>
                            <span className="text-gray-400">Werewolf</span>
                            <span className="mx-2">/</span>
                            <Link href={`/${locale}/novel/${novelId}`} className="hover:text-pink-600">
                                {novel.title}
                            </Link>
                            <span className="mx-2">/</span>
                            <span className="text-gray-900 font-medium">{chapter.title}</span>
                        </nav>
                    </div>

                    {/* 小说封面和基本信息 */}
                    <div className="flex gap-8 mb-8">
                        <div className="w-48 h-64 bg-gray-200 rounded-lg flex-shrink-0">
                            <ImageWithFallback
                                width={192}
                                height={256}
                                src={novel.cover}
                                alt={novel.title}
                                className="w-full h-full object-cover rounded-lg"
                            />
                        </div>
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{novel.title}</h1>
                            <p className="text-lg text-gray-600 mb-4">Author: {novel.author}</p>
                            <div className="text-2xl font-bold text-gray-900 mb-4">{chapter.title}</div>
                            <div className="text-sm text-gray-500">
                                <div>Author: {novel.author}</div>
                                <div>{formatTime(novel.lastChapterUpdateTime)}</div>
                            </div>
                        </div>
                    </div>

                    {/* 章节内容 */}
                    <div className="prose prose-lg max-w-none mb-8">
                        <div className="reader-content whitespace-pre-wrap">
                            {chapter.content || '章节内容加载中...'}
                        </div>
                    </div>

                    {/* 章节导航按钮 */}
                    <div className="flex justify-center gap-4 mb-8">
                        {prevChapter ? (
                            <Link
                                href={`/${locale}/novel/${novelId}/${prevChapter.title.replaceAll(' ', '-')}_${prevChapter.id}`}
                                className="px-6 py-3 bg-pink-100 text-pink-600 rounded-lg font-semibold hover:bg-pink-200 transition-colors"
                            >
                                ◄ Previous Chapter
                            </Link>
                        ) : (
                            <div className="px-6 py-3 bg-gray-100 text-gray-400 rounded-lg font-semibold">
                                ◄ Previous Chapter
                            </div>
                        )}

                        {nextChapter ? (
                            <Link
                                href={`/${locale}/novel/${novelId}/${nextChapter.title.replaceAll(' ', '-')}_${nextChapter.id}`}
                                className="px-6 py-3 bg-pink-600 text-white rounded-lg font-semibold hover:bg-pink-700 transition-colors"
                            >
                                Next Chapter ▸
                            </Link>
                        ) : (
                            <div className="px-6 py-3 bg-gray-100 text-gray-400 rounded-lg font-semibold">
                                Next Chapter ▸
                            </div>
                        )}
                    </div>

                    {/* 最新章节预览 */}
                    <div className="reader-surface rounded-xl border border-gray-200 p-6 mb-8">
                        <h2 className="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                            <div className="w-1 h-6 bg-pink-600 rounded-full"></div>
                            Latest chapter
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {chapterList.list.slice(0, 6).map((chapterItem) => (
                                <Link
                                    key={chapterItem.id}
                                    href={`/${locale}/novel/${novelId}/${chapterItem.title.replaceAll(' ', '-')}_${chapterItem.id}`}
                                    className="group p-4 border border-gray-200 rounded-lg hover:border-pink-300 hover:bg-pink-50 transition-all duration-200"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-pink-600 font-semibold text-sm group-hover:text-pink-700 transition-colors">
                                            {novel.title}
                                        </h3>
                                        <span className="text-xs text-gray-500">
                                            <Icon name="clock" size={12} className="inline mr-1" />
                                            {formatTime(novel.lastChapterUpdateTime)}
                                        </span>
                                    </div>
                                    <div className="text-gray-900 font-medium mb-2 group-hover:text-pink-600 transition-colors">
                                        Chapter {chapterItem.chapterNum}
                                    </div>
                                    <p className="text-sm text-gray-600 line-clamp-2">
                                        {chapterItem.title}
                                    </p>
                                </Link>
                            ))}
                        </div>
                        <div className="text-center mt-6">
                            <button className="bg-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-pink-700 transition-colors">
                                More Chapters
                            </button>
                        </div>
                    </div>

                    {/* 推荐小说 */}
                    <div className="reader-surface rounded-xl border border-gray-200 p-6">
                        <h2 className="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                            <div className="w-1 h-6 bg-pink-600 rounded-full"></div>
                            You may also like
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {novel.relatedNovelList?.slice(0, 8).map((relatedNovel) => (
                                <Link
                                    key={relatedNovel.id}
                                    href={`/${locale}/novel/${relatedNovel.code}_${relatedNovel.id}`}
                                    className="group"
                                >
                                    <div className="w-full h-48 bg-gray-200 rounded-lg mb-3 overflow-hidden">
                                        <ImageWithFallback
                                            width={192}
                                            height={256}
                                            src={relatedNovel.cover}
                                            alt={relatedNovel.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>
                                    <h3 className="text-sm font-semibold text-gray-900 group-hover:text-pink-600 transition-colors line-clamp-2 mb-1">
                                        {relatedNovel.title}
                                    </h3>
                                    <p className="text-xs text-gray-500 mb-1">Author Name</p>
                                    <p className="text-xs text-gray-400">603.8K views</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 右侧工具栏 */}
                <div className="w-16 bg-gray-800 flex flex-col items-center relative">
                    <div className="space-y-6 sticky top-[71px] pt-6">
                        {/* 目录列表按钮 */}
                        <button
                            onClick={() => setActiveDrawer(activeDrawer === 'chapterList' ? null : 'chapterList')}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 ${activeDrawer === 'chapterList'
                                ? 'bg-pink-600 hover:bg-pink-700'
                                : 'bg-gray-700 hover:bg-gray-600'
                                }`}
                            title="Chapter List"
                        >
                            <Icon name="catalog" size={20} color="white" />
                        </button>

                        {/* 阅读设置按钮 */}
                        <button
                            onClick={() => setActiveDrawer(activeDrawer === 'settings' ? null : 'settings')}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 ${activeDrawer === 'settings'
                                ? 'bg-pink-600 hover:bg-pink-700'
                                : 'bg-gray-700 hover:bg-gray-600'
                                }`}
                            title="Reading Settings"
                        >
                            <Icon name="settings" size={20} color="white" />
                        </button>


                        {/* 相关推荐按钮 */}
                        <button
                            onClick={() => setActiveDrawer(activeDrawer === 'related' ? null : 'related')}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 ${activeDrawer === 'related'
                                ? 'bg-pink-600 hover:bg-pink-700'
                                : 'bg-gray-700 hover:bg-gray-600'
                                }`}
                            title="You May Also Like"
                        >
                            <Icon name="heart" size={20} color="white" />
                        </button>
                    </div>
                </div>
            </div>

            {/* 固定在右下角的二维码 */}
            <div className="fixed bottom-8 right-8 reader-surface rounded-lg shadow-lg p-4 ">
                <div className="text-center">
                    <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-white font-bold text-sm">G</span>
                    </div>
                    <QRCode
                        url={`${typeof window !== 'undefined' ? window.location.origin : ''}/${locale}/novel/${novelId}`}
                        size={120}
                        platformConfig={platformConfig}
                        showScanText={false}
                    />
                    <p className="text-xs text-gray-600 mt-2 font-medium">SCAN CODE TO READ ON APP</p>
                </div>
            </div>

            {/* 抽屉组件 */}
            <ChapterListDrawer
                open={activeDrawer === 'chapterList'}
                onClose={() => setActiveDrawer(null)}
                chapterList={chapterList}
                currentChapterId={chapter.id}
                novelId={novelId}
                locale={locale}
            />

            {/* 阅读设置抽屉 */}
            <ReadingSettingsDrawer
                open={activeDrawer === 'settings'}
                onClose={() => setActiveDrawer(null)}
            />

            {/* 相关推荐抽屉 */}
            <RelatedNovelsDrawer
                open={activeDrawer === 'related'}
                onClose={() => setActiveDrawer(null)}
                relatedNovels={novel.relatedNovelList || []}
                locale={locale}
            />

        </div>
    );
}

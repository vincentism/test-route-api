"use client";
import { NovelChapterListData, NovelChapterListItem, NovelItem, AppPlatform } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import Link from 'next/link';
import { useState } from 'react';
import Icon from '../common/Icon';
import ImageWithFallback from '../common/ImageWithFallback';
import ChapterListDrawer from './drawers/ChapterListDrawer';
import ReadingSettingsDrawer from './drawers/ReadingSettingsDrawer';
import RelatedNovelsDrawer from './drawers/RelatedNovelsDrawer';
import Footer from '../layout/Footer';
import { formatDate } from '@/lib/date-formatter';
import { useTranslation } from '@/hooks/useTranslation';
import { formatRoutePath, replaceChapterTitle, triggerAppDownloadExpand } from '@/lib/util';
import { SeoPageType } from '@/lib/app-config';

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
    platformConfig,
    dictionary,
}: DesktopChapterReaderProps) {
    const [activeDrawer, setActiveDrawer] = useState<'chapterList' | 'settings' | 'related' | 'share' | null>(null);
    const { t } = useTranslation({ dictionary });
    

    // 找到当前章节的索引
    const currentChapterIndex = chapterList?.list?.findIndex(c => c.id === chapter.id);
    const prevChapter = currentChapterIndex > 0 ? chapterList?.list?.[currentChapterIndex - 1] : null;
    const nextChapter = currentChapterIndex < (chapterList?.list?.length || 0) - 1 ? chapterList?.list?.[currentChapterIndex + 1] : null;

    // 格式化时间 - 使用多语言格式化
    const formatTime = (timestamp: number) => {
        return formatDate(timestamp, locale);
    };

    return (
        <div className="h-screen pt-[64px]">
            <div className="flex reader-surface">
                {/* 左侧分享区域 */}
                <div className="w-20 reader-surface border-r border-[var(--reader-border)] flex flex-col items-center py-8 relative">
                    <div className="space-y-6 sticky top-[71px] pt-6">
                        <div className="text-center">
                            <button
                                onClick={() => {
                                    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`;
                                    window.open(url, '_blank', 'width=600,height=400');
                                }}
                                className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center mb-2 cursor-pointer hover:bg-blue-700 transition-colors"
                                title="Share on Facebook"
                            >
                                <Icon name="facebook" size={20} color="white" />
                            </button>
                            <button
                                onClick={() => {
                                    const url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(`${novel.title} - ${chapter.title}`)}`;
                                    window.open(url, '_blank', 'width=600,height=400');
                                }}
                                className="w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center mb-2 cursor-pointer hover:bg-gray-800 transition-colors"
                                title="Share on X (Twitter)"
                            >
                              <span className="text-sm font-bold">X</span>
                            </button>
                            <button
                                onClick={() => {
                                    const url = `https://wa.me/?text=${encodeURIComponent(`${novel.title} - ${chapter.title} ${window.location.href}`)}`;
                                    window.open(url, '_blank');
                                }}
                                className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mb-2 cursor-pointer hover:bg-green-600 transition-colors"
                                title="Share on WhatsApp"
                            >
                                <Icon name="whatsapp" size={20} color="white" />
                            </button>
                            <button
                                onClick={() => {
                                    const url = `https://reddit.com/submit?url=${encodeURIComponent(window.location.href)}&title=${encodeURIComponent(`${novel.title} - ${chapter.title}`)}`;
                                    window.open(url, '_blank', 'width=600,height=400');
                                }}
                                className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center mb-2 cursor-pointer hover:bg-orange-600 transition-colors"
                                title="Share on Reddit"
                            >
                                <Icon name="reddit" size={20} color="white" />
                            </button>
                            <button
                                onClick={async () => {
                                    try {
                                        await navigator.clipboard.writeText(window.location.href);
                                        // 可以添加一个临时提示
                                    } catch (err) {
                                        console.error('Failed to copy: ', err);
                                    }
                                }}
                                className="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-600 transition-colors"
                                title="Copy Link"
                            >
                                <Icon name="copy" size={20} color="white" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* 中间主要内容区域 */}
                <div className="flex-1 max-w-4xl mx-auto px-8 py-8">
                    {/* 面包屑导航 */}
                    <div className="mb-6">
                        <nav className="text-sm opacity-70">
                            <Link href={`/${locale}`} className="hover:text-[var(--color-primary)] transition-colors">{t('navigation.home')}</Link>
                            <span className="mx-2">/</span>
                            <Link href={`/${locale}/novel/${novelId}`} className="hover:text-[var(--color-primary)] transition-colors">
                                {novel.title}
                            </Link>
                            <span className="mx-2">/</span>
                            <span className="font-medium opacity-100">{chapter.title}</span>
                        </nav>
                    </div>

                    {/* 小说封面和基本信息 */}
                    <div className="flex gap-8 mb-8">
                        <div className="w-48 h-64 bg-[var(--reader-card-bg)] rounded-lg flex-shrink-0 border border-[var(--reader-border)]">
                            <ImageWithFallback
                                width={192}
                                height={256}
                                src={novel.cover}
                                alt={novel.title}
                                className="w-full h-full object-cover rounded-lg"
                            />
                        </div>
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold mb-2">{novel.title}</h1>
                            <p className="text-lg opacity-80 mb-4">{t('novel.author')}: {novel.author}</p>
                            <div className="text-2xl font-bold mb-4">{chapter.title}</div>
                            <div className="text-sm opacity-60">
                                <div>{t('novel.author')}: {novel.author}</div>
                                <div>{formatTime(novel.lastChapterUpdateTime)}</div>
                            </div>
                        </div>
                    </div>

                    {/* 章节内容 */}
                    <article className="prose prose-lg max-w-none mb-8">
                        <div className="reader-surface rounded-xl border border-[var(--reader-border)] p-8 shadow-sm hover:shadow-md transition-all duration-300">
                            <div className="reader-content whitespace-pre-wrap leading-relaxed">
                                {chapter.content || ''}
                            </div>
                        </div>
                    </article>

                    {/* 解锁提示 - 当章节需要解锁时显示 */}
                    {chapter.unlockStatus === 0 && (
                        <section className="mb-8">
                            <div className="reader-surface rounded-xl border-2 border-[var(--color-primary)]/20 bg-gradient-to-br from-[var(--color-primary)]/5 to-[var(--color-primary-light)]/5 p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                                <div className="flex items-center  gap-6">
                                    {/* 图标区域 */}
                                    <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-xl flex items-center justify-center shadow-md">
                                        <Icon name="download" size={32} color="white" />
                                    </div>
                                    
                                    {/* 内容区域 */}
                                    <div className="flex-1">
                                        <h3 className="text-2xl font-bold mb-3 text-[var(--color-primary-dark)]">
                                            {t('reader.unlockPrompt.title')}
                                        </h3>
                                        <p className="text-base opacity-80 mb-4 leading-relaxed">
                                            {t('reader.unlockPrompt.description')}
                                        </p>
                                        <p className="text-sm opacity-70 mb-6 flex items-center gap-2">
                                            <Icon name="check" size={16} className="text-[var(--color-primary)]" />
                                            <span>{t('reader.unlockPrompt.benefits')}</span>
                                        </p>
                                        
                                        {/* 下载按钮 */}
                                        <button
                                            onClick={() => triggerAppDownloadExpand()}
                                            className="group relative px-8 py-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-[var(--color-primary)]/30 hover:-translate-y-0.5 transition-all duration-300 ease-out"
                                            aria-label={t('reader.unlockPrompt.downloadButton')}
                                        >
                                            <div className="flex items-center gap-2">
                                                <Icon name="download" size={20} color="white" />
                                                <span>{t('reader.unlockPrompt.downloadButton')}</span>
                                                <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* 章节导航按钮 */}
                    <nav className="flex justify-center gap-4 mb-8" aria-label={t('reader.chapterNavigation')}>
                        {prevChapter ? (
                            <Link
                                href={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(prevChapter, locale), prevChapter.id, SeoPageType.CHAPTER_DETAIL)}`}
                                className="group relative px-8 py-4 bg-gradient-to-r from-slate-50 to-white border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:border-[var(--color-primary)]/40 hover:shadow-lg hover:shadow-[var(--color-primary)]/10 hover:-translate-y-0.5 transition-all duration-300 ease-out"
                                aria-label={`${t('reader.prevChapter')}: ${prevChapter.title}`}
                            >
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                    <span>{t('reader.prevChapter')}</span>
                                </div>
                            </Link>
                        ) : (
                            <div className="px-8 py-4 bg-slate-100 text-slate-400 rounded-xl font-semibold border-2 border-slate-200">
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                    <span>{t('reader.prevChapter')}</span>
                                </div>
                            </div>
                        )}

                        {nextChapter ? (
                            <Link
                                href={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(nextChapter, locale), nextChapter.id, SeoPageType.CHAPTER_DETAIL)}`}
                                className="group relative px-8 py-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-[var(--color-primary)]/30 hover:-translate-y-0.5 transition-all duration-300 ease-out"
                                aria-label={`${t('reader.nextChapter')}: ${nextChapter.title}`}
                            >
                                <div className="flex items-center gap-2">
                                    <span>{t('reader.nextChapter')}</span>
                                    <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </Link>
                        ) : (
                            <div className="px-8 py-4 bg-slate-100 text-slate-400 rounded-xl font-semibold border-2 border-slate-200">
                                <div className="flex items-center gap-2">
                                    <span>{t('reader.nextChapter')}</span>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </div>
                        )}
                    </nav>

                    {/* 最新章节预览 */}
                    <section className="reader-surface rounded-xl border border-[var(--reader-border)] p-8 shadow-sm hover:shadow-md transition-shadow duration-300 mb-8">
                        <header className="mb-6">
                            <h2 className="text-2xl font-bold flex items-center gap-3">
                                <div className="w-1 h-6 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                                <span>{t('novel.latestChapter')}</span>
                            </h2>
                            <p className="opacity-70 text-sm mt-2 ml-4">
                                {t('novel.totalChaptersTitle')}: {chapterList.list.length}
                            </p>
                        </header>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {chapterList.list.map((chapterItem, index) => (
                                <article key={chapterItem.id} className="group">
                                    <Link
                                        href={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(chapterItem, locale), chapterItem.id, SeoPageType.CHAPTER_DETAIL)}`}
                                        className="block relative reader-surface rounded-lg p-4 border border-[var(--reader-border)] hover:border-[var(--color-primary)]/40 transition-all duration-300 ease-out hover:shadow-md hover:shadow-[var(--color-primary)]/10 hover:-translate-y-0.5"
                                        aria-label={`${t('novel.readChapter')} ${chapterItem.chapterNum}: ${chapterItem.title}`}
                                        style={{
                                            animationDelay: `${index * 100}ms`,
                                            animation: 'fadeInUp 0.4s ease-out forwards'
                                        }}
                                    >
                                        {/* 章节编号装饰 */}
                                        <div className="absolute top-3 right-3 w-6 h-6 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center text-xs font-semibold text-[var(--color-primary)] group-hover:bg-[var(--color-primary)]/20 transition-all duration-300">
                                            {chapterItem.chapterNum}
                                        </div>
                                        
                                        <div className="pr-8">
                                            {/* 小说标题 */}
                                            <div className="mb-2">
                                                <h3 className="text-[var(--color-primary)] font-medium text-xs group-hover:text-[var(--color-primary-dark)] transition-colors line-clamp-1">
                                                    {novel.title}
                                                </h3>
                                            </div>
                                            
                                            {/* 章节标题 */}
                                            <h4 className="font-semibold text-sm mb-2 group-hover:text-[var(--color-primary-dark)] transition-colors line-clamp-2 leading-tight">
                                                {chapterItem.title}
                                            </h4>
                                            
                                            {/* 更新时间 */}
                                            <div className="flex items-center gap-1.5 text-xs opacity-60 group-hover:opacity-80 transition-all">
                                                <Icon name="clock" size={10} className="opacity-60" />
                                                <time dateTime={new Date(Number(novel.lastChapterUpdateTime)).toISOString()}>
                                                    {formatTime(novel.lastChapterUpdateTime)}
                                                </time>
                                            </div>
                                            
                                            {/* 悬浮时显示的装饰线 */}
                                            <div className="w-0 h-0.5 bg-[var(--color-primary)] rounded-full mt-3 transition-all duration-300 group-hover:w-12"></div>
                                        </div>
                                        
                                        {/* 悬浮时的箭头图标 */}
                                        <div className="absolute bottom-3 right-3 w-5 h-5 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-1 group-hover:translate-x-0 shadow-sm">
                                            <svg className="w-2.5 h-2.5 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </Link>
                                </article>
                            ))}
                        </div>
                        <div className="text-center mt-8" >
                            <button onClick={() => triggerAppDownloadExpand()}  className="group relative bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-[var(--color-primary)]/30 hover:scale-105 transition-all duration-300 ease-out">
                                <div className="flex items-center gap-2">
                                    <span>{t('novel.moreChapters')}</span>
                                    <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </button>
                        </div>
                    </section>

                    {/* 推荐小说 */}
                    <section className="reader-surface rounded-xl border border-[var(--reader-border)] p-8 shadow-sm hover:shadow-md transition-shadow duration-300">
                        <header className="mb-6">
                            <h2 className="text-2xl font-bold flex items-center gap-3">
                                <div className="w-1 h-6 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                                <span>{t('reader.youMayAlsoLike')}</span>
                            </h2>
                            <p className="opacity-70 text-sm mt-2 ml-4">
                                {t('reader.discoverMore')}
                            </p>
                        </header>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {novel.relatedNovelList?.slice(0, 8).map((relatedNovel, index) => (
                                <article key={relatedNovel.id} className="group">
                                    <Link
                                        href={`/${locale}/novel/${formatRoutePath(relatedNovel.title, relatedNovel.id, SeoPageType.NOVEL_DETAIL)}`}
                                        className="block"
                                        style={{
                                            animationDelay: `${index * 150}ms`,
                                            animation: 'fadeInUp 0.5s ease-out forwards'
                                        }}
                                    >
                                        <div className="relative reader-surface rounded-xl p-4 border border-[var(--reader-border)] hover:border-[var(--color-primary)]/40 transition-all duration-300 ease-out hover:shadow-lg hover:shadow-[var(--color-primary)]/10 hover:-translate-y-1">
                                            {/* 封面图片 */}
                                            <div className="w-full h-40 bg-[var(--reader-card-bg)] rounded-lg mb-3 overflow-hidden border border-[var(--reader-border)]">
                                                <ImageWithFallback
                                                    width={160}
                                                    height={200}
                                                    src={relatedNovel.cover}
                                                    alt={relatedNovel.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                            </div>
                                            
                                            {/* 内容信息 */}
                                            <div className="space-y-2">
                                                <h3 className="text-sm font-semibold group-hover:text-[var(--color-primary-dark)] transition-colors line-clamp-2 h-[2.4rem] leading-[1.3]">
                                                    {relatedNovel.title}
                                                </h3>
                                                
                                                <div className="flex items-center justify-between text-xs opacity-60">
                                                    <span className="flex items-center gap-1">
                                                        <Icon name="read" size={10} className="opacity-60" />
                                                        <span>603.8K</span>
                                                    </span>
                                                    <div className="flex items-center gap-1">
                                                        <Icon name="heart" size={10} className="text-[var(--color-primary)] opacity-60" />
                                                        <span>4.9</span>
                                                    </div>
                                                </div>
                                                
                                                {/* 标签 */}
                                                {relatedNovel.tagList && relatedNovel.tagList.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 mt-2">
                                                        <span className="px-2 py-1 bg-[var(--color-primary)]/10 text-[var(--color-primary-dark)] rounded-full text-xs font-medium">
                                                            {relatedNovel.tagList[0]?.name || 'Romance'}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                            
                                            {/* 悬浮时的装饰效果 */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-primary)]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl pointer-events-none"></div>
                                        </div>
                                    </Link>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>

                {/* 右侧工具栏 */}
                <div className="w-16 bg-slate-800 flex flex-col items-center relative">
                    <div className="space-y-6 sticky top-[71px] pt-6">
                        {/* 目录列表按钮 */}
                        <button
                            onClick={() => setActiveDrawer(activeDrawer === 'chapterList' ? null : 'chapterList')}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 ${activeDrawer === 'chapterList'
                                ? 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-light)]'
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
                                ? 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-light)]'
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
                                ? 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-light)]'
                                : 'bg-gray-700 hover:bg-gray-600'
                                }`}
                            title="You May Also Like"
                        >
                            <Icon name="heart" size={20} color="white" />
                        </button>
                    </div>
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
                dictionary={dictionary}
            />

            {/* 阅读设置抽屉 */}
            <ReadingSettingsDrawer
                open={activeDrawer === 'settings'}
                dictionary={dictionary}
                onClose={() => setActiveDrawer(null)}
            />

            {/* 相关推荐抽屉 */}
            <RelatedNovelsDrawer
                open={activeDrawer === 'related'}
                onClose={() => setActiveDrawer(null)}
                relatedNovels={novel.relatedNovelList || []}
                locale={locale}
                dictionary={dictionary}
            />

            <Footer 
                deviceType="desktop" 
                dictionary={dictionary!} 
                locale={locale}
                platformConfig={platformConfig!}
            />
        </div>
    );
}

"use client";
import { useReadingSettings } from '@/hooks/useReadingSettings';
import { NovelChapterListData, NovelChapterListItem, NovelItem } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import { useState, useEffect, useRef, useCallback } from 'react';
import MobileBottomBar from './MobileBottomBar';
import MobileCatalogDrawer from './MobileCatalogDrawer';
import MobileSettingsDrawer from './MobileSettingsDrawer';
import MobileTopBar from './MobileTopBar';
import Link from 'next/link';
import { useAppDownload } from '@/hooks/useAppDownload';
import Icon from '@/components/common/Icon';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { useTranslation } from '@/hooks/useTranslation';
import { formatRoutePath, replaceChapterTitle } from '@/lib/util';
import { SeoPageType } from '@/lib/app-config';

interface MobileChapterReaderProps {
    novel: NovelItem;
    chapter: NovelChapterListItem;
    locale: string;
    novelId: string;
    chapterId: string;
    chapterList: NovelChapterListData;
    dictionary?: Dictionary;
}

const AUTO_HIDE_DELAY = 3000; // 3秒后自动隐藏工具栏

/**
 * 移动端章节阅读器 - 优化版本
 * 1. 工具栏自动隐藏（3秒无操作）
 * 2. 优化视觉层次和交互体验
 * 3. 沉浸式阅读优先
 */
export default function MobileChapterReader({
    novel,
    chapter,
    locale,
    novelId,
    chapterList,
    dictionary
}: MobileChapterReaderProps) {
    const { update, settings } = useReadingSettings();
    const { t } = useTranslation({ dictionary });
    const [openBars, setOpenBars] = useState(false);
    const [catalogOpen, setCatalogOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [shareOpen, setShareOpen] = useState(false); // 新增：分享抽屉状态

    // App下载处理
    const { handleDownload } = useAppDownload({
        sourceCode: novel.code,
        lang: locale,
    });

    // 自动隐藏定时器
    const autoHideTimerRef = useRef<NodeJS.Timeout | null>(null);

    // 找到当前章节的索引，计算上一章和下一章
    const currentChapterIndex = chapterList.list.findIndex(c => c.id === chapter.id);
    const prevChapter = currentChapterIndex > 0 ? chapterList.list[currentChapterIndex - 1] : null;
    const nextChapter = currentChapterIndex < chapterList.list.length - 1 ? chapterList.list[currentChapterIndex + 1] : null;

    // 重置自动隐藏计时器
    const resetAutoHide = useCallback(() => {
        if (autoHideTimerRef.current) {
            clearTimeout(autoHideTimerRef.current);
        }
        autoHideTimerRef.current = setTimeout(() => {
            if (!settingsOpen && !catalogOpen) {
                setOpenBars(false);
            }
        }, AUTO_HIDE_DELAY);
    }, [settingsOpen, catalogOpen]);

    // 当工具栏显示时，启动自动隐藏
    useEffect(() => {
        if (openBars && !settingsOpen && !catalogOpen) {
            resetAutoHide();
        }
        return () => {
            if (autoHideTimerRef.current) {
                clearTimeout(autoHideTimerRef.current);
            }
        };
    }, [openBars, settingsOpen, catalogOpen, resetAutoHide]);

    // 点击页面的处理逻辑
    const handlePageClick = () => {
        // 如果设置抽屉打开，先关闭设置抽屉
        if (!openBars) {
            setOpenBars(true);
            resetAutoHide();
            return;
        }

        if (settingsOpen) {
            setSettingsOpen(false);
            resetAutoHide();
            return;
        }

        if (openBars) {
            setOpenBars(false);
            return;
        }
    };

    // 主题切换逻辑 - 在浅色和暗色之间切换
    const handleToggleTheme = () => {
        const isDark = settings.theme === 'dark';
        update({ theme: isDark ? 'light' : 'dark' });
        resetAutoHide();
    };

    // 打开设置抽屉
    const handleOpenSettings = () => {
        setSettingsOpen(true);
        if (autoHideTimerRef.current) {
            clearTimeout(autoHideTimerRef.current);
        }
    };

    // 关闭设置抽屉
    const handleCloseSettings = () => {
        setSettingsOpen(false);
        resetAutoHide();
    };

    // 打开目录抽屉
    const handleOpenCatalog = () => {
        setCatalogOpen(true);
        setSettingsOpen(false);
        setOpenBars(false);
        if (autoHideTimerRef.current) {
            clearTimeout(autoHideTimerRef.current);
        }
    };

    // 关闭目录抽屉
    const handleCloseCatalog = () => {
        setCatalogOpen(false);
        resetAutoHide();
    };

    // 打开分享抽屉
    const handleOpenShare = () => {
        setShareOpen(true);
        setOpenBars(false);
        if (autoHideTimerRef.current) {
            clearTimeout(autoHideTimerRef.current);
        }
    };

    // 关闭分享抽屉
    const handleCloseShare = () => {
        setShareOpen(false);
    };

    // 分享功能
    const handleShare = (platform: string) => {
        const url = typeof window !== 'undefined' ? window.location.href : '';
        const title = `${novel.title} - ${chapter.title}`;
        const text = `${t('reader.reading')} ${title}`;

        switch (platform) {
            case 'facebook':
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
                break;
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank');
                break;
            case 'whatsapp':
                window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank');
                break;
            case 'reddit':
                window.open(`https://reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`, '_blank');
                break;
            case 'copy':
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(url);
                    // 可以添加一个toast提示
                }
                break;
        }
        setShareOpen(false);
    };

    return (
        <>
            {/* 顶部操作栏 */}
            <MobileTopBar
                visible={openBars}
                novelTitle={novel.title}
                locale={locale}
                novelId={novelId}
                onShare={handleOpenShare}
                dictionary={dictionary}
            />

            {/* 主要阅读区域 */}
            <main className="min-h-screen reader-surface  transition-all duration-300" onClick={handlePageClick}>
                {/* 章节标题区域 */}
                <header className="px-[1.6rem] pt-[1.6rem] border-b border-[#eee] dark:border-[#333] reader-surface">
                    <div className="mb-[1.2rem]">
                        <Link 
                            href={`/${locale}/novel/${novelId}`}
                            className="text-[1.4rem] text-[var(--color-primary)] dark:text-[var(--color-primary-light)] font-medium hover:opacity-80 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {novel.title}
                        </Link>
                    </div>
                    <h1 className="text-[2.2rem] font-bold text-[#1A1A1A] dark:text-white leading-[3rem] mb-[1rem]">
                        {chapter?.title}
                    </h1>
                    <div className="flex items-center gap-[1.2rem] text-[1.2rem] text-[#999] dark:text-[#666] pb-[1rem]">
                        <span className="flex items-center gap-[0.4rem]">
                            <Icon name="read" size="1.4rem" />
                            {t('novel.author')}: {novel.author}
                        </span>
                    </div>
                </header>

                {/* 章节内容区域 - 语义化article */}
                <article className="reader-surface px-[1.6rem] py-[3.2rem]">
                    <div className="reader-content max-w-none">
                        {chapter?.content?.split('\n').map((paragraph, index) => (
                            paragraph.trim() && (
                                <p key={index} className="mb-[2.4rem] last:mb-0 text-justify">
                                    {paragraph.trim()}
                                </p>
                            )
                        )) || <p className="text-[#999]">{t('common.loading')}</p>}
                    </div>
                </article>

                {/* 解锁提示 - 当章节需要解锁时显示 */}
                {chapter.unlockStatus === 0 && (
                    <section className="reader-surface px-[1.6rem] pb-[3.2rem]">
                        <div className="reader-surface rounded-[1.6rem] border-2 border-[var(--color-primary)]/20 bg-gradient-to-br from-[var(--color-primary)]/5 to-[var(--color-primary-light)]/5 p-[2rem] shadow-lg">
                            <div className="flex items-start gap-[1.6rem]">
                               
                                {/* 内容区域 */}
                                <div className="flex-1">
                                    <h3 className="text-[1.8rem] font-bold mb-[0.8rem] text-[var(--color-primary-dark)] dark:text-[var(--color-primary-light)]">
                                        {t('reader.unlockPrompt.title')}
                                    </h3>
                                    <p className="text-[1.4rem] opacity-80 mb-[1.2rem] leading-relaxed text-[#333] dark:text-[#CCC]">
                                        {t('reader.unlockPrompt.description')}
                                    </p>
                                    <p className="text-[1.2rem] opacity-70 mb-[1.6rem] flex items-center gap-[0.8rem] text-[#666] dark:text-[#999]">
                                        <Icon name="check" size="1.4rem" className="text-[var(--color-primary)]" />
                                        <span>{t('reader.unlockPrompt.benefits')}</span>
                                    </p>
                                    
                                    {/* 下载按钮 */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDownload();
                                            resetAutoHide();
                                        }}
                                        className="w-full group flex items-center justify-center gap-[0.8rem] px-[2rem] py-[1.4rem] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-[1.2rem] shadow-lg shadow-[var(--color-primary)]/30 hover:shadow-xl hover:shadow-[var(--color-primary)]/40 hover:-translate-y-[0.2rem] transition-all duration-300 active:scale-95 font-semibold"
                                        aria-label={t('reader.unlockPrompt.downloadButton')}
                                    >
                                        <Icon name="download" size="2rem" />
                                        <span className="text-[1.6rem]">{t('reader.unlockPrompt.downloadButton')}</span>
                                        <svg className="w-[1.6rem] h-[1.6rem] transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* 猜你喜欢区块 - 新增 */}
                {novel.relatedNovelList && novel.relatedNovelList.length > 0 && (
                    <section className="reader-surface py-[3.2rem] border-t border-[#eee] dark:border-[#333]">
                        <div className="px-[1.6rem] mb-[2rem]">
                            <h2 className="text-[1.8rem] font-bold text-[#1A1A1A] dark:text-white flex items-center gap-[0.8rem]">
                                <div className="w-[0.4rem] h-[1.8rem] bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                                <span>{t('reader.youMayAlsoLike')}</span>
                            </h2>
                        </div>
                        
                        <div className="overflow-x-auto scrollbar-hide px-[1.6rem]">
                            <div className="flex gap-[1.2rem] pb-[0.8rem]">
                                {novel.relatedNovelList.slice(0, 6).map((relatedNovel, index) => (
                                    <Link
                                        key={relatedNovel.id}
                                        href={`/${locale}/novel/${formatRoutePath(relatedNovel.title, relatedNovel.id, SeoPageType.NOVEL_DETAIL)}`}
                                        className="flex-shrink-0 w-[14rem] group"
                                        onClick={(e) => e.stopPropagation()}
                                        style={{
                                            animation: 'fadeInUp 0.4s ease-out forwards',
                                            animationDelay: `${index * 100}ms`,
                                            opacity: 0
                                        }}
                                    >
                                        <div className="reader-surface rounded-[1.2rem] border border-[#eee] dark:border-[#333] overflow-hidden shadow-sm hover:shadow-md active:scale-95 transition-all duration-300">
                                            {/* 封面 */}
                                            <div className="relative w-full h-[18rem] bg-[#f5f5f5] dark:bg-[#2A2A2A] overflow-hidden">
                                                <ImageWithFallback
                                                    src={relatedNovel.cover}
                                                    alt={relatedNovel.title}
                                                    width={140}
                                                    height={180}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                                {/* 渐变遮罩 */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                            </div>
                                            {/* 信息 */}
                                            <div className="p-[1.2rem]">
                                                <h3 className="text-[1.4rem] font-semibold text-[#1A1A1A] dark:text-white line-clamp-2 leading-[2rem] h-[4rem] mb-[0.8rem] group-hover:text-[var(--color-primary)] transition-colors">
                                                    {relatedNovel.title}
                                                </h3>
                                                <div className="flex items-center justify-between text-[1.2rem] text-[#999] dark:text-[#666]">
                                                    <span className="flex items-center gap-[0.4rem]">
                                                        <Icon name="read" size="1.2rem" />
                                                        <span>603K</span>
                                                    </span>
                                                    <span className="flex items-center gap-[0.4rem]">
                                                        <Icon name="heart" size="1.2rem" className="text-[var(--color-primary)]" />
                                                        <span>4.9</span>
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                                <div className="min-w-[0.6rem] inline-block"></div>
                            </div>
                        </div>
                    </section>
                )}

                {/* 章节导航按钮区域 */}
                <nav className="reader-surface px-[1.6rem] py-[2rem]  border-t border-[#eee] dark:border-[#333] w-full" aria-label={t('reader.chapterNavigation')}>
                    <div className="space-y-[1.2rem] w-full">
                        {/* 上一章和下一章 */}
                        <div className="flex gap-[1.2rem] w-full">
                            {/* 上一章 */}
                            {prevChapter ? (
                                <Link
                                    href={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(prevChapter, locale), prevChapter.id, SeoPageType.CHAPTER_DETAIL)}`}
                                    className="flex-1 flex items-center justify-center gap-[0.6rem] py-[1.4rem] bg-white dark:bg-[#2A2A2A] text-[#333] dark:text-[#CCC] rounded-[1.2rem] border-2 border-[#eee] dark:border-[#333] hover:border-[var(--color-primary)]/40 hover:shadow-md transition-all duration-300 active:scale-95 font-medium"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        resetAutoHide();
                                    }}
                                    aria-label={`${t('reader.prevChapter')}: ${prevChapter.title}`}
                                >
                                    <Icon name="arrowRight" size="1.6rem" className="rotate-180" />
                                    <span className="text-[1.4rem]">{t('reader.prevChapter')}</span>
                                </Link>
                            ) : (
                                <div className="flex-1 flex items-center justify-center gap-[0.6rem]  py-[1.4rem] bg-[#f5f5f5] dark:bg-[#2A2A2A] text-[#999] dark:text-[#666] rounded-[1.2rem] border-2 border-[#eee] dark:border-[#333]">
                                    <Icon name="arrowRight" size="1.6rem" className="rotate-180" />
                                    <span className="text-[1.4rem] font-medium">{t('reader.prevChapter')}</span>
                                </div>
                            )}

                            {/* 下一章 */}
                            {nextChapter ? (
                                <Link
                                    href={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(nextChapter, locale), nextChapter.id, SeoPageType.CHAPTER_DETAIL)}`}
                                    className="flex-1 flex items-center justify-center gap-[0.6rem]  py-[1.4rem] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-[1.2rem] shadow-lg shadow-[var(--color-primary)]/30 hover:shadow-xl hover:shadow-[var(--color-primary)]/40 hover:-translate-y-[0.2rem] transition-all duration-300 active:scale-95 font-semibold"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        resetAutoHide();
                                    }}
                                    aria-label={`${t('reader.nextChapter')}: ${nextChapter.title}`}
                                >
                                    <span className="text-[1.4rem]">{t('reader.nextChapter')}</span>
                                    <Icon name="arrowRight" size="1.6rem" />
                                </Link>
                            ) : (
                                <div className="flex-1 flex items-center justify-center gap-[0.6rem] py-[1.4rem] bg-[#f5f5f5] dark:bg-[#2A2A2A] text-[#999] dark:text-[#666] rounded-[1.2rem] border-2 border-[#eee] dark:border-[#333]">
                                    <span className="text-[1.4rem] font-medium">{t('reader.nextChapter')}</span>
                                    <Icon name="arrowRight" size="1.6rem" />
                                </div>
                            )}
                        </div>

                        {/* 下载APP按钮 */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDownload();
                                resetAutoHide();
                            }}
                            className="w-full flex items-center justify-center gap-[0.8rem] px-[2rem] py-[1.6rem] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-[1.2rem] shadow-lg shadow-[var(--color-primary)]/30 hover:shadow-xl hover:shadow-[var(--color-primary)]/40 hover:-translate-y-[0.2rem] transition-all duration-300 active:scale-95"
                            aria-label={t('reader.downloadApp')}
                        >
                            <Icon name="download" size="2rem" />
                            <span className="text-[1.6rem] font-semibold">{t('reader.downloadApp')}</span>
                        </button>
                    </div>
                </nav>
            </main>

            {/* 设置抽屉 */}
            <MobileSettingsDrawer
                open={settingsOpen}
                onClose={handleCloseSettings}
                bottomBarHeight={openBars && settingsOpen ? 6.3 : 0}
                dictionary={dictionary}
            />

            {/* 底部操作栏 */}
            <MobileBottomBar
                visible={openBars}
                currentTheme={settings.theme}
                onOpenCatalog={handleOpenCatalog}
                onToggleTheme={handleToggleTheme}
                onOpenSettings={handleOpenSettings}
                dictionary={dictionary}
            />

            {/* 目录抽屉 */}
            <MobileCatalogDrawer
                open={catalogOpen}
                onClose={handleCloseCatalog}
                chapterList={chapterList}
                currentChapterId={chapter.id}
                locale={locale}
                novelId={novelId}
                dictionary={dictionary}
                novel={novel}
            />

            {/* 分享抽屉 - 新增 */}
            <div
                className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[1000] transition-opacity duration-300 ${shareOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={handleCloseShare}
            >
                <div
                    className={`fixed bottom-0 left-0 right-0 bg-white dark:bg-[#1A1A1A] rounded-t-[2rem] transition-transform duration-300 ${shareOpen ? 'translate-y-0' : 'translate-y-full'}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* 抽屉头部 */}
                    <div className="flex items-center justify-between px-[2rem] py-[1.6rem] border-b border-[#eee] dark:border-[#333]">
                        <h3 className="text-[1.8rem] font-bold text-[#1A1A1A] dark:text-white">
                            {t('common.share')}
                        </h3>
                        <button
                            onClick={handleCloseShare}
                            className="w-[3.2rem] h-[3.2rem] flex items-center justify-center rounded-full bg-[#f5f5f5] dark:bg-[#2A2A2A] hover:bg-[#eee] dark:hover:bg-[#333] transition-colors active:scale-95"
                            aria-label={t('common.close')}
                        >
                            <Icon name="close" size="2rem" />
                        </button>
                    </div>

                    {/* 分享按钮网格 */}
                    <div className="px-[2rem] py-[2.4rem]">
                        <div className="grid grid-cols-4 gap-[2rem]">
                            {/* Facebook */}
                            <button
                                onClick={() => handleShare('facebook')}
                                className="flex flex-col items-center gap-[0.8rem] active:scale-95 transition-transform"
                            >
                                <div className="w-[5.6rem] h-[5.6rem] bg-[#1877F2] rounded-[1.6rem] flex items-center justify-center shadow-md hover:shadow-lg transition-shadow">
                                    <Icon name="facebook" size="3.2rem" color="white" />
                                </div>
                                <span className="text-[1.2rem] text-[#333] dark:text-[#CCC]">Facebook</span>
                            </button>

                            {/* Twitter/X */}
                            <button
                                onClick={() => handleShare('twitter')}
                                className="flex flex-col items-center gap-[0.8rem] active:scale-95 transition-transform"
                            >
                                <div className="w-[5.6rem] h-[5.6rem] bg-[#000000] rounded-[1.6rem] flex items-center justify-center shadow-md hover:shadow-lg transition-shadow">
                                    <span className="text-white text-[2.4rem] font-bold">𝕏</span>
                                </div>
                                <span className="text-[1.2rem] text-[#333] dark:text-[#CCC]">Twitter</span>
                            </button>

                            {/* WhatsApp */}
                            <button
                                onClick={() => handleShare('whatsapp')}
                                className="flex flex-col items-center gap-[0.8rem] active:scale-95 transition-transform"
                            >
                                <div className="w-[5.6rem] h-[5.6rem] bg-[#25D366] rounded-[1.6rem] flex items-center justify-center shadow-md hover:shadow-lg transition-shadow">
                                    <Icon name="whatsapp" size="3.2rem" color="white" />
                                </div>
                                <span className="text-[1.2rem] text-[#333] dark:text-[#CCC]">WhatsApp</span>
                            </button>

                            {/* Reddit */}
                            <button
                                onClick={() => handleShare('reddit')}
                                className="flex flex-col items-center gap-[0.8rem] active:scale-95 transition-transform"
                            >
                                <div className="w-[5.6rem] h-[5.6rem] bg-[#FF4500] rounded-[1.6rem] flex items-center justify-center shadow-md hover:shadow-lg transition-shadow">
                                    <Icon name="reddit" size="3.2rem" color="white" />
                                </div>
                                <span className="text-[1.2rem] text-[#333] dark:text-[#CCC]">Reddit</span>
                            </button>
                        </div>

                        {/* 复制链接 */}
                        <button
                            onClick={() => handleShare('copy')}
                            className="w-full mt-[2rem] flex items-center justify-center gap-[0.8rem] px-[2rem] py-[1.6rem] bg-[#f5f5f5] dark:bg-[#2A2A2A] text-[#333] dark:text-white rounded-[1.2rem] border-2 border-[#eee] dark:border-[#333] hover:border-[var(--color-primary)]/40 hover:shadow-md transition-all duration-300 active:scale-95 font-medium"
                        >
                            <Icon name="copy" size="2rem" />
                            <span className="text-[1.6rem]">{t('common.copyLink')}</span>
                        </button>
                    </div>

                    {/* 底部安全区域 */}
                    <div className="h-[2rem]"></div>
                </div>
            </div>
        </>
    );
}

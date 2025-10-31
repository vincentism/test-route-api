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
import { useTranslation } from '@/hooks/useTranslation';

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
    chapterList
}: MobileChapterReaderProps) {
    const { update, settings } = useReadingSettings();
    const { t } = useTranslation();
    const [openBars, setOpenBars] = useState(false);
    const [catalogOpen, setCatalogOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    
    // App下载处理
    const { handleDownload } = useAppDownload(novel.code, locale);
    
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

    return (
        <>
            {/* 顶部操作栏 */}
            <MobileTopBar
                visible={openBars}
                novelTitle={novel.title}
                locale={locale}
                novelId={novelId}
            />

            {/* 主要阅读区域 */}
            <div className="min-h-screen reader-surface pb-[6rem] transition-all duration-300" onClick={handlePageClick}>
                {/* 章节标题区域 */}
                <div className="px-[1.6rem] py-[2rem] border-b border-[#eee] dark:border-[#333] reader-surface">
                    <div className="mb-[1.2rem]">
                        <span className="text-[1.2rem] text-[#999] dark:text-[#666] font-medium">{novel.title}</span>
                    </div>
                    <h1 className="text-[2rem] font-bold text-[#1A1A1A] dark:text-white leading-[2.8rem] mb-[1.6rem]">
                        {chapter?.title}
                    </h1>
                </div>

                {/* 章节内容区域 */}
                <div className="reader-surface px-[1.6rem] py-[3.2rem]">
                    <div className="reader-content max-w-none">
                        {chapter?.content?.split('\n').map((paragraph, index) => (
                            paragraph.trim() && (
                                <p key={index} className="mb-[2rem] last:mb-0 leading-relaxed">
                                    {paragraph.trim()}
                                </p>
                            )
                        )) || <p className="text-[#999]">Loading...</p>}
                    </div>
                </div>

                {/* 章节导航按钮区域 */}
                <div className="reader-surface px-[1.6rem] py-[2.4rem] pb-[8rem] border-t border-[#eee] dark:border-[#333]">
                    <div className="flex gap-[1.6rem]">
                        {/* 上一章 */}
                        {prevChapter ? (
                            <Link
                                href={`/${locale}/novel/${novelId}/${prevChapter.title.replaceAll(' ', '-')}_${prevChapter.id}`}
                                className="flex-1 flex items-center justify-center gap-[0.8rem] px-[1.6rem] py-[1.2rem] bg-[#f8f8f8] dark:bg-[#2A2A2A] text-[#333] dark:text-[#CCC] rounded-[1.2rem] hover:bg-[#f0f0f0] dark:hover:bg-[#333] transition-colors active:scale-95"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    resetAutoHide();
                                }}
                            >
                                <Icon name="arrowRight" size="1.8rem" className="rotate-180" />
                                <span className="text-[1.5rem] font-medium">{t('reader.prev')}</span>
                            </Link>
                        ) : (
                            <div className="flex-1 flex items-center justify-center gap-[0.8rem] px-[1.6rem] py-[1.2rem] bg-[#f8f8f8] dark:bg-[#2A2A2A] text-[#999] dark:text-[#666] rounded-[1.2rem]">
                                <Icon name="arrowRight" size="1.8rem" className="rotate-180" />
                                <span className="text-[1.5rem] font-medium">{t('reader.prev')}</span>
                            </div>
                        )}

                        {/* 下载APP */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDownload();
                                resetAutoHide();
                            }}
                            className="flex-1 flex items-center justify-center gap-[0.8rem] px-[1.6rem] py-[1.2rem] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-[1.2rem] hover:opacity-90 transition-opacity active:scale-95 font-medium"
                        >
                            <Icon name="download" size="1.8rem" />
                            <span className="text-[1.5rem]">{t('reader.download')}</span>
                        </button>

                        {/* 下一章 */}
                        {nextChapter ? (
                            <Link
                                href={`/${locale}/novel/${novelId}/${nextChapter.title.replaceAll(' ', '-')}_${nextChapter.id}`}
                                className="flex-1 flex items-center justify-center gap-[0.8rem] px-[1.6rem] py-[1.2rem] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-[1.2rem] hover:opacity-90 transition-opacity active:scale-95 font-medium"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    resetAutoHide();
                                }}
                            >
                                <span className="text-[1.5rem]">{t('reader.next')}</span>
                                <Icon name="arrowRight" size="1.8rem" />
                            </Link>
                        ) : (
                            <div className="flex-1 flex items-center justify-center gap-[0.8rem] px-[1.6rem] py-[1.2rem] bg-[#f8f8f8] dark:bg-[#2A2A2A] text-[#999] dark:text-[#666] rounded-[1.2rem]">
                                <span className="text-[1.5rem] font-medium">{t('reader.next')}</span>
                                <Icon name="arrowRight" size="1.8rem" />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 设置抽屉 */}
            <MobileSettingsDrawer
                open={settingsOpen}
                onClose={handleCloseSettings}
                bottomBarHeight={openBars && settingsOpen ? 64 : 0}
            />

            {/* 底部操作栏 */}
            <MobileBottomBar
                visible={openBars}
                currentTheme={settings.theme}
                onOpenCatalog={handleOpenCatalog}
                onToggleTheme={handleToggleTheme}
                onOpenSettings={handleOpenSettings}
            />

            {/* 目录抽屉 */}
            <MobileCatalogDrawer
                open={catalogOpen}
                onClose={handleCloseCatalog}
                chapterList={chapterList}
                currentChapterId={chapter.id}
                locale={locale}
                novelId={novelId}
            />
        </>
    );
}

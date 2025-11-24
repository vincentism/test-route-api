'use client';

import { ConfigData, NovelChapterListItem, NovelItem, AppPlatform } from "@/types/api";
import Link from 'next/link';
import { useState } from 'react';
import Icon from '../common/Icon';
import ChapterPreview from './components/ChapterPreview';
import FixedQRCode from './components/FixedQRCode';
import NovelHeader from './components/NovelHeader';
import RelatedNovels from './components/RelatedNovels';
import { formatDate } from '@/lib/date-formatter';
import { triggerAppDownloadExpand, formatRoutePath, replaceChapterTitle } from "@/lib/util";
import { useTranslation } from '@/hooks/useTranslation';
import { SeoPageType } from "@/lib/app-config";

interface DesktopNovelDetailProps {
  novel: NovelItem;
  config?: ConfigData | null;
  chapters: NovelChapterListItem[];
  locale: string;
  novelId: string;
  firstChapter: NovelChapterListItem;
  platformConfig?: AppPlatform;
  dictionary?: any;
}

/**
 * PC端小说详情页 - 现代化设计，优化SEO和用户体验
 */
export default function DesktopNovelDetail({
  novel,
  chapters,
  locale,
  novelId,
  firstChapter,
  platformConfig,
  dictionary,
}: DesktopNovelDetailProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'catalog'>('overview');
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const [isChapterExpanded, setIsChapterExpanded] = useState(false);
  const { t } = useTranslation({ dictionary });

  // 格式化更新时间 - 使用多语言格式化
  const formatUpdateTime = (timestamp: number) => {
    return formatDate(timestamp, locale);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 pt-16">
      {/* 小说头部信息 */}
      <header className="relative">
        <NovelHeader novel={novel} chapters={chapters} locale={locale} novelId={novelId} dictionary={dictionary} />
      </header>

      <main className="max-w-7xl mx-auto px-6 pb-16" role="main">
        {/* 标签页导航 - 更紧凑的现代化设计 */}
        <nav className="flex items-center justify-between mb-8" role="tablist" aria-label={t('novel.navigationTabs')}>
          <div className="relative bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-1 shadow-sm">
            <div className="flex relative">
              {/* 活动标签背景 */}
              <div
                className={`absolute top-0.5 bottom-0.5 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-lg shadow-sm transition-all duration-300 ease-out ${activeTab === 'overview' ? 'left-0.5 w-[calc(50%-0.125rem)]' : 'left-1/2 w-[calc(50%-0.125rem)]'
                  }`}
              />

              <button
                onClick={() => setActiveTab('overview')}
                role="tab"
                aria-selected={activeTab === 'overview'}
                aria-controls="overview-panel"
                className={`relative z-10 px-6 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 ${activeTab === 'overview'
                  ? 'text-white'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                {t('novel.overview')}
              </button>
              <button
                onClick={() => setActiveTab('catalog')}
                role="tab"
                aria-selected={activeTab === 'catalog'}
                aria-controls="catalog-panel"
                className={`relative z-10 px-6 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 ${activeTab === 'catalog'
                  ? 'text-white'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                {t('novel.catalog')}
              </button>
            </div>
          </div>

          {/* 扫码阅读按钮 - 更紧凑的设计 */}
          <button
            onClick={() => triggerAppDownloadExpand()}
            className="group cursor-pointer relative bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 ease-out"
            aria-label={t('novel.scanCodeToRead')}
          >
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              <span>{t('novel.scanCodeToRead')}</span>
            </div>
          </button>
        </nav>

        {/* 内容区域 - 同时渲染两个标签页内容以优化SEO */}
        {/* 概览标签页 */}
        <div 
          id="overview-panel" 
          role="tabpanel" 
          aria-labelledby="overview-tab" 
          className={`space-y-8 ${activeTab === 'overview' ? 'block' : 'hidden'}`}
        >
            {/* 简介区域 - 更紧凑的现代化卡片设计 */}
            <section className="bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-shadow duration-300">

              <header className="mb-8">
                <h2
                  id="related-novels-heading"
                  className="text-2xl font-bold text-gray-900 flex items-center gap-3 relative"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full shadow-sm"></div>
                    <div className="w-1 h-4 bg-gradient-to-b from-[var(--color-primary-light)] to-[var(--color-primary-dark)] rounded-full opacity-60"></div>
                  </div>
                  <span className="bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    {t('novel.totalChapters')}
                  </span>
                  <div className="absolute -bottom-2 left-8 w-12 h-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full opacity-60"></div>
                </h2>
              </header>

              <div className="relative">
                <div className={`transition-all duration-500 ease-out ${isSummaryExpanded ? '' : 'line-clamp-3'
                  }`}>
                  <p className="text-slate-700 leading-relaxed  whitespace-pre-wrap">
                    {novel.summary}
                  </p>
                </div>



                {novel.summary.length > 200 && (
                  <button
                    onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                    className="group mt-6 inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-primary)]/5 hover:bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] font-semibold rounded-xl border border-[var(--color-primary)]/20 hover:border-[var(--color-primary)]/30 transition-all duration-300 hover:shadow-md hover:shadow-[var(--color-primary)]/10"
                    aria-expanded={isSummaryExpanded}
                    aria-controls="novel-summary"
                  >
                    <span>{isSummaryExpanded ? t('novel.showLess') : t('novel.showMore')}</span>
                    <Icon
                      name="arrowDown"
                      size={14}
                      color="currentColor"
                      className={`transition-transform duration-300 ${isSummaryExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                )}
              </div>
            </section>

            {/* 第一章预览 */}
            <ChapterPreview
              firstChapter={firstChapter}
              novelId={novelId}
              locale={locale}
              dictionary={dictionary}
            />

            {/* 推荐小说 - 移动到第一章下方 */}
            <RelatedNovels
              relatedNovels={novel.relatedNovelList}
              locale={locale}
              dictionary={dictionary}
            />
        </div>

        {/* 目录标签页 - 更紧凑的现代化章节列表设计 */}
        <div 
          id="catalog-panel" 
          role="tabpanel" 
          aria-labelledby="catalog-tab" 
          className={`bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-6 shadow-sm ${activeTab === 'catalog' ? 'block' : 'hidden'}`}
        >
            <header className="mb-8">
              <h2
                id="related-novels-heading"
                className="text-2xl font-bold text-gray-900 flex items-center gap-3 relative"
              >
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full shadow-sm"></div>
                  <div className="w-1 h-4 bg-gradient-to-b from-[var(--color-primary-light)] to-[var(--color-primary-dark)] rounded-full opacity-60"></div>
                </div>
                <span className="bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  {t('novel.latestChapter')}
                </span>
                <div className="absolute -bottom-2 left-8 w-12 h-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full opacity-60"></div>
              </h2>
              <p className="text-gray-600 text-sm mt-2 ml-8">
                {t('novel.totalChapters')}: {novel.lastChapterNum}
              </p>
            </header>


            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {chapters.map((chapter, index) => (
                <article 
                  key={chapter.id} 
                  className={`group ${!isChapterExpanded && index >= 9 ? 'hidden' : ''}`}
                >
                  <Link
                    href={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(chapter, locale), chapter.id, SeoPageType.CHAPTER_DETAIL)}`}
                    className="block relative bg-white rounded-lg p-4 border border-slate-200/60 hover:border-[var(--color-primary)]/40 transition-all duration-300 ease-out hover:shadow-md hover:shadow-[var(--color-primary)]/10 hover:-translate-y-0.5 group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-[var(--color-primary)]/5"
                    aria-label={`${t('novel.readChapter')} ${chapter.chapterNum}: ${chapter.title}`}
                  >
                    {/* 章节编号装饰 */}
                    <div className="absolute top-3 right-3 w-6 h-6 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center text-xs font-semibold text-[var(--color-primary)] group-hover:bg-[var(--color-primary)]/20 transition-all duration-300">
                      {chapter.chapterNum}
                    </div>

                    <div className="pr-8">
                      {/* 小说标题 */}
                      <div className="mb-2">
                        <h3 className="text-[var(--color-primary)] font-medium text-xs group-hover:text-[var(--color-primary-dark)] transition-colors line-clamp-1">
                          {novel.title}
                        </h3>
                      </div>

                      {/* 章节标题 */}
                      <h4 className="text-slate-900 font-semibold text-sm mb-2 group-hover:text-[var(--color-primary-dark)] transition-colors line-clamp-2 leading-tight">
                        {chapter.title}
                      </h4>

                      {/* 更新时间 */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 group-hover:text-slate-600 transition-colors">
                        <Icon name="clock" size={10} className="opacity-60" />
                          {formatUpdateTime(novel.lastChapterUpdateTime)}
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

            {/* 展开/收起按钮 */}
            {chapters.length > 9 && (
              <div className="text-center mt-6">
                <button
                  onClick={() => setIsChapterExpanded(!isChapterExpanded)}
                  className="group relative bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white px-6 py-2.5 rounded-xl font-medium shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 ease-out"
                  aria-expanded={isChapterExpanded}
                  aria-controls="chapter-list"
                >
                  <div className="flex items-center gap-2">
                    <span>{isChapterExpanded ? t('novel.showLess') : t('novel.moreChapters')}</span>
                    <Icon
                      name="arrowDown"
                      size={14}
                      color="currentColor"
                      className={`transition-transform duration-300 ${isChapterExpanded ? 'rotate-180' : ''}`}
                    />
                  </div>
                </button>
              </div>
            )}
        </div>
      </main>

      {/* 固定在右下角的二维码 */}
      <FixedQRCode
        url={`${typeof window !== 'undefined' ? window.location.origin : ''}/${locale}/novel/${novelId}`}
        platformConfig={platformConfig}
      />
    </div>
  );
}
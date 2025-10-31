'use client';

import { ConfigData, NovelChapterListItem, NovelItem, AppPlatform } from "@/types/api";
import Link from 'next/link';
import { useState } from 'react';
import Icon from '../common/Icon';
import ChapterPreview from './components/ChapterPreview';
import CompactShareButtons from './components/CompactShareButtons';
import FixedQRCode from './components/FixedQRCode';
import NovelHeader from './components/NovelHeader';
import RelatedNovels from './components/RelatedNovels';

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
 * PC端小说详情页 - 全新设计，参考现代阅读平台UI
 */
export default function DesktopNovelDetail({
  novel,
  chapters,
  locale,
  novelId,
  firstChapter,
  platformConfig,
}: DesktopNovelDetailProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'catalog'>('overview');
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const [isChapterExpanded, setIsChapterExpanded] = useState(false);

  // 格式化更新时间
  const formatUpdateTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-white pt-20">
      {/* 小说头部信息 */}
      <NovelHeader novel={novel} chapters={chapters} locale={locale} novelId={novelId} />

      {/* 分享按钮 */}
      <div className="max-w-7xl mx-auto px-6 mb-8">
        <CompactShareButtons
          shareUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/${locale}/novel/${novelId}`}
          shareText={`${novel.title} by ${novel.author}`}
        />
      </div>

      <main className="max-w-7xl mx-auto px-6 pb-8">
        {/* 标签页导航 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'overview'
                ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'catalog'
                ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
            >
              Catalog
            </button>
          </div>
          <button className="bg-[var(--color-primary)] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[var(--color-primary-light)] transition-colors">
            SCAN CODE TO READ ON APP
          </button>
        </div>

        {/* 内容区域 */}
        {activeTab === 'overview' ? (
          <div className="space-y-8">
            {/* 简介 */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 flex items-center gap-2">
                <div className="w-1 h-6 bg-[var(--color-primary)] rounded-full"></div>
                Synopsis
              </h2>
              <div className="relative">
                <p className={`text-gray-700 leading-relaxed transition-all duration-300 ${isSummaryExpanded ? '' : 'line-clamp-4'
                  }`}>
                  {novel.summary}
                </p>
                {novel.summary.length > 200 && (
                  <button
                    onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                    className="mt-4 text-[var(--color-primary)] hover:text-[var(--color-primary-light)] font-semibold flex items-center gap-2 transition-colors"
                  >
                    <span>{isSummaryExpanded ? 'Show Less' : 'Show More'}</span>
                    <Icon
                      name="arrowDown"
                      size={16}
                      color="currentColor"
                      className={`transition-transform duration-300 ${isSummaryExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                )}
              </div>
            </div>

            {/* 第一章预览 */}
            <ChapterPreview
              firstChapter={firstChapter}
              novelId={novelId}
              locale={locale}
            />

            {/* 推荐小说 - 移动到第一章下方 */}
            <RelatedNovels
              relatedNovels={novel.relatedNovelList}
              locale={locale}
            />
          </div>
        ) : (
          /* 目录 */
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
              <div className="w-1 h-6 bg-[var(--color-primary)] rounded-full"></div>
              Latest chapter
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(isChapterExpanded ? chapters : chapters.slice(0, 6)).map((chapter) => (
                <Link
                  key={chapter.id}
                  href={`/${locale}/novel/${novelId}/${chapter.title.replaceAll(' ', '-')}_${chapter.id}`}
                  className="group p-4 border border-gray-200 rounded-lg hover:border-pink-300 hover:bg-[var(--color-primary-light)] transition-all duration-200"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-[var(--color-primary)] font-semibold text-sm group-hover:text-[var(--color-primary-light)] transition-colors">
                      {novel.title}
                    </h3>
                    <span className="text-xs text-gray-500">
                      <Icon name="clock" size={12} className="inline mr-1" />
                      {formatUpdateTime(novel.lastChapterUpdateTime)}
                    </span>
                  </div>
                  <div className="text-gray-900 font-medium mb-2 group-hover:text-pink-600 transition-colors">
                    Chapter {chapter.chapterNum}
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {chapter.title}
                  </p>
                </Link>
              ))}
            </div>
            {chapters.length > 6 && (
              <div className="text-center mt-6">
                <button
                  onClick={() => setIsChapterExpanded(!isChapterExpanded)}
                  className="bg-[var(--color-primary)] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[var(--color-primary-light)] transition-colors"
                >
                  {isChapterExpanded ? 'Show Less' : 'More Chapters'}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 固定在右下角的二维码 */}
      <FixedQRCode
        url={`${typeof window !== 'undefined' ? window.location.origin : ''}/${locale}/novel/${novelId}`}
        platformConfig={platformConfig}
      />
    </div>
  );
}
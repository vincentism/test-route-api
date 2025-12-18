'use client';

import { NovelChapterListItem, NovelItem } from '@/types/api';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import Icon from '../common/Icon';
import ImageWithFallback from '../common/ImageWithFallback';
import ShareButtons from '../common/ShareButtons';
import NovelDetail from './NovelDetail';
import NovelIntroduction from './NovelIntroduction';
import { useTranslation } from '@/hooks/useTranslation';
import { useAppDownload } from '@/hooks/useAppDownload';
import { formatRoutePath, replaceChapterTitle } from '@/lib/util';
import { SeoPageType } from '@/lib/app-config';

interface MobileNovelDetailProps {
  novel: NovelItem;
  chapters: NovelChapterListItem[];
  locale: string;
  novelId: string;
  firstChapter: NovelChapterListItem;
  dictionary?: any;
}

/**
 * 移动端小说详情页 - 全面优化版本
 * 特性：现代化设计、流畅动效、语义化结构、SEO优化
 */
export default function MobileNovelDetail({
  novel,
  chapters,
  locale,
  novelId,
  firstChapter,
  dictionary
}: MobileNovelDetailProps) {
  const { t } = useTranslation({ dictionary });
  const { handleDownload } = useAppDownload({
    sourceCode: novel.code,
    lang: locale,
  });

  // 状态管理
  const [showBackToTop, setShowBackToTop] = useState(false);

  // 章节显示逻辑
  const DISPLAY_CHAPTER_COUNT = 20;
  const displayedChapters = chapters.slice(0, DISPLAY_CHAPTER_COUNT);
  const hasMoreChapters = chapters.length > DISPLAY_CHAPTER_COUNT;

  // 滚动监听 - 只监听返回顶部按钮
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      setShowBackToTop(scrollTop > 800);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 返回顶部
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // 返回上一页
  const goBack = () => {
    if (typeof window !== 'undefined') {
      window.history.back();
    }
  };

  return (
    <article className="min-h-screen bg-[#F8F9F9]">
      {/* 顶部导航栏 - 非固定定位 */}
      <nav className="bg-white border-b border-gray-100 top-[5.6rem] sticky z-50">
        <div className="flex items-center justify-between h-[5.6rem] px-[1.6rem]">
          <button
            onClick={goBack}
            className="flex items-center justify-center w-[4rem] h-[4rem] rounded-full bg-gray-50 hover:bg-gray-100 active:scale-95 transition-all duration-200"
          >
            <Icon name="arrowLeft" size={20} color="#374151" />
          </button>

          <div className="flex items-center space-x-[1.2rem]">
            <Link
              href={`/${locale}`}
              className="flex items-center justify-center w-[4rem] h-[4rem] rounded-full bg-gray-50 hover:bg-gray-100 active:scale-95 transition-all duration-200"
            >
              <Icon name="home" size={20} color="#374151" />
            </Link>
            <button
              onClick={() => {
                if (typeof window !== 'undefined' && navigator.share) {
                  navigator.share({
                    title: novel.title,
                    text: `${novel.title} by ${novel.author}`,
                    url: window.location.href
                  });
                }
              }}
              className="flex items-center justify-center w-[4rem] h-[4rem] rounded-full bg-gray-50 hover:bg-gray-100 active:scale-95 transition-all duration-200"
            >
              <Icon name="share" size={20} color="#374151" />
            </button>
          </div>
        </div>
      </nav>

      {/* 主要内容区域 */}
      <main>
        {/* 小说封面和基本信息 - 英雄区域 */}
        <section className="bg-white px-[1.6rem] pt-[2.4rem] pb-[2.4rem] mb-[1.2rem]">
          <div className="flex space-x-[2rem]">
            <div className="relative group">
              <div className="w-[13rem] h-[19rem] bg-gradient-to-br from-gray-100 to-gray-200 rounded-[1.6rem] flex-shrink-0 shadow-lg overflow-hidden transform group-hover:scale-105 transition-transform duration-300">
                <ImageWithFallback
                  width={130}
                  height={190}
                  src={novel.cover}
                  alt={novel.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="flex-1 min-w-0 pt-[1rem]">
              <h1 className="text-[2.2rem] font-bold text-gray-900 mb-[1.4rem] leading-[2.8rem] line-clamp-2">
                {novel.title}
              </h1>

              <div className="mb-[1.8rem]">
                <p className="text-[1.5rem] text-gray-600 font-medium">
                  {novel.author}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-[1.4rem] mb-[1.4rem]">
                <div className="flex items-center px-[1rem] py-[0.6rem] bg-blue-50 rounded-full">
                  <Icon name="language" size={14} color="#3B82F6" />
                  <span className="ml-[0.6rem] text-[1.3rem] text-blue-600 font-medium">{novel.lang}</span>
                </div>
                <div className="flex items-center px-[1rem] py-[0.6rem] bg-amber-50 rounded-full">
                  <Icon name="adult" size={14} color="#F59E0B" />
                  <span className="ml-[0.6rem] text-[1.3rem] text-amber-600 font-medium">{novel.grade}+</span>
                </div>
              </div>

              {chapters.length > 0 && (
                <div className="inline-flex items-center px-[1rem] py-[0.6rem] bg-emerald-50 rounded-full">
                  <Icon name="read" size={14} color="#10B981" />
                  <span className="ml-[0.6rem] text-[1.3rem] text-emerald-600 font-medium">
                    {chapters.length} {t('novel.chapters').toLowerCase()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 小说简介 */}
        <section className="bg-white mb-[1.2rem]">
          <NovelIntroduction novel={novel} dictionary={dictionary} />
        </section>

        {/* 第一章内容 */}
        <section className="bg-white mb-[1.2rem]">
          <NovelDetail
            nextUrl={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(chapters[1], locale), chapters[1]?.id || '', SeoPageType.CHAPTER_DETAIL)}`}
            firstChapter={firstChapter}
            dictionary={dictionary}
            locale={locale}
            novel={novel}
          />
        </section>

        {/* 分享模块 */}
        <section className="bg-white mb-[1.2rem]">
          <ShareButtons
            shareUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/${locale}/novel/${novelId}`}
            shareText={`${novel.title} by ${novel.author}`}
            dictionary={dictionary}
          />
        </section>

        {/* 推荐小说 - SEO 友好的 ul/li/a 结构 */}
        {novel.relatedNovelList && novel.relatedNovelList.length > 0 && (
          <section className="bg-white mb-[1.2rem]">
            <div className="px-[1.6rem] pt-[2rem] pb-[1.2rem]">
              <h2 className="text-[2rem] font-bold text-gray-900 flex items-center mb-[1.6rem]">
                <div className="w-[0.4rem] h-[2rem] bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full mr-[1rem]"></div>
                {t('novel.relatedNovels')}
              </h2>
            </div>
            <nav aria-label="Related novels">
              <ul className="overflow-x-auto scrollbar-hide">
                <li className="flex space-x-[1.2rem] px-[1.6rem] pb-[2rem] list-none">
                  {novel.relatedNovelList.slice(0, 5).map((relatedNovel) => (
                    <Link
                      key={relatedNovel.id}
                      href={`/${locale}/novel/${relatedNovel.id}`}
                      className="flex-shrink-0 w-[14rem] group block"
                      title={relatedNovel.title}
                    >
                      <div className="bg-gray-50 rounded-[1.6rem] p-[1.2rem] hover:bg-gray-100 transition-all duration-300 transform hover:-translate-y-1">
                        <div className="w-full h-[16rem] bg-gradient-to-br from-gray-100 to-gray-200 rounded-[1.2rem] mb-[1rem] overflow-hidden">
                          <ImageWithFallback
                            width={120}
                            height={160}
                            src={relatedNovel.cover}
                            alt={relatedNovel.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                        <h3 className="text-[1.4rem] font-semibold text-gray-900 line-clamp-2 group-hover:text-pink-600 transition-colors mb-[0.4rem] leading-[1.8rem] h-[3.7rem]">
                          {relatedNovel.title}
                        </h3>
                        <p className="text-[1.2rem] text-gray-500">{relatedNovel.author}</p>
                      </div>
                    </Link>
                  ))}
                </li>
              </ul>
            </nav>
          </section>
        )}

        {/* 章节列表 */}
        <section className="bg-white mb-[8rem]">
          <div className="px-[1.6rem] py-[2.4rem]">
            <div className="flex items-center justify-between mb-[2rem]">
              <h2 className="text-[2rem] font-bold text-gray-900 flex items-center">
                <div className="w-[0.4rem] h-[2rem] bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full mr-[1rem]"></div>
                {t('novel.chapters')}
              </h2>
              <div className="px-[1.2rem] py-[0.6rem] bg-gray-50 rounded-full">
                <span className="text-[1.3rem] text-gray-600 font-medium">
                  {chapters.length} {t('novel.totalChapters').toLowerCase()}
                </span>
              </div>
            </div>

            <div className="space-y-[0.2rem]">
              <ul>
                {displayedChapters.map((chapter, index) => (
                  <li key={chapter.id}>
                    <Link
                      href={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(chapter, locale), chapter.id, SeoPageType.CHAPTER_DETAIL)}`}
                      key={chapter.id}
                      className="flex items-center h-[6rem] px-[1.6rem] rounded-[1.2rem] hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-200 group border border-transparent hover:border-blue-100"
                    >
                      <div className="flex items-center justify-center w-[3.2rem] h-[3.2rem] rounded-full bg-gradient-to-br from-gray-100 to-gray-200 group-hover:from-blue-100 group-hover:to-indigo-100 transition-all duration-200">
                        <span className="text-[1.2rem] font-bold text-gray-600 group-hover:text-blue-600">
                          {index + 1}
                        </span>
                      </div>
                      <span className='w-[1.2rem] inline-block'></span>
                      <div className="flex-1 min-w-0">
                        <span className={`text-[1.5rem] font-medium block truncate transition-colors duration-200 ${chapter.unlockStatus === 0
                          ? 'text-gray-400'
                          : 'text-gray-700 group-hover:text-blue-700'
                          }`}>
                          {chapter.title}
                        </span>
                      </div>
                      <span className='w-[1rem] inline-block'></span>
                      <div className="flex items-center">
                        {chapter.unlockStatus === 0 && (
                          <div className="flex items-center justify-center w-[2.4rem] h-[2.4rem] rounded-full bg-gray-100">
                            <Icon name="download" size={12} color="#9CA3AF" />
                          </div>
                        )}
                        <span className='w-[0.8rem] inline-block'></span>
                        <Icon name="more" size={16} color="#D1D5DB" className=" group-hover:text-blue-400 transition-colors" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 查看更多章节引导 */}
            {hasMoreChapters && (
              <div className="mt-[2.4rem]">
                <div className="relative">
                  <div
                    className="absolute inset-0 rounded-[1.6rem]"
                    style={{
                      background: `linear-gradient(to right, var(--color-gradient-start, #C74AFC) 10%, var(--color-gradient-mid, #8454FD) 10%, var(--color-gradient-end, #6366f1) 10%)`,
                      opacity: 0.1
                    }}
                  ></div>
                  <button
                    onClick={handleDownload}
                    className="relative w-full h-[5.6rem] rounded-[1.6rem] flex items-center justify-center space-x-[1rem] shadow-xl shadow-purple-200 hover:shadow-2xl hover:shadow-purple-300 active:scale-98 transition-all duration-200"
                    style={{
                      background: `linear-gradient(to right, var(--color-gradient-start, #C74AFC), var(--color-gradient-mid, #8454FD), var(--color-gradient-end, #6366f1))`
                    }}
                  >
                    <Icon name="arrowDown" size={18} color="white" className="rotate-180" />
                    <span className="text-white text-[1.7rem] font-bold">
                      {t('novel.viewMoreChapters')} ({chapters.length - DISPLAY_CHAPTER_COUNT}+)
                    </span>
                  </button>
                </div>
                <p className="text-center text-[1.3rem] text-gray-500 mt-[1.2rem]">
                  {t('novel.viewAllChapters')}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* 底部固定操作栏 - 优化设计 */}
      <div className="fixed bottom-0 left-0 right-0 z-40">
        <div className="border-t border-[#eee] shadow-2xl">
          <div className="flex h-[5.6rem]">
            <Link
              href={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(chapters[0], locale), chapters[0]?.id || '', SeoPageType.CHAPTER_DETAIL)}`}
              className="flex-1 flex items-center justify-center transition-all duration-200 active:scale-98 gradient-button"
              style={{
                background: `linear-gradient(to right, var(--color-gradient-start, #C74AFC), var(--color-gradient-mid, #8454FD), var(--color-gradient-end, #6366f1))`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `linear-gradient(to right, #B541E6, #7348E0, #4f46e5)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = `linear-gradient(to right, var(--color-gradient-start, #C74AFC), var(--color-gradient-mid, #8454FD), var(--color-gradient-end, #6366f1))`;
              }}
            >
              <Icon name="read" size={22} color="white" />
              <span className="ml-[1rem] text-[1.7rem] font-bold text-white">{t('novel.readNow')}</span>
            </Link>
            <button
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center bg-white hover:bg-gray-50 transition-colors duration-200 active:scale-98"
            >
              <Icon name="download" size={22} color="#6B7280" />
              <span className="ml-[1rem] text-[1.7rem] font-bold text-gray-700">{t('novel.download')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 返回顶部按钮 */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-[9rem] right-[2rem] z-50 w-[5rem] h-[5rem] bg-white/90 backdrop-blur-sm rounded-full shadow-xl shadow-gray-300/50 flex items-center justify-center hover:shadow-2xl hover:bg-white active:scale-95 transition-all duration-200"
        >
          <Icon name="arrowUp" size={20} color="#6B7280" />
        </button>
      )}

      {/* 隐藏滚动条的样式 */}
      <style jsx global>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </article>
  );
}
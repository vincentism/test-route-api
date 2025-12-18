'use client';

import { NovelItem } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import Link from 'next/link';
import { formatRoutePath } from '@/lib/util';
import { SeoPageType } from '@/lib/app-config';
import ImageWithFallback from '@/components/common/ImageWithFallback';

interface NovelsListPageProps {
  novels: NovelItem[];
  locale: string;
  dictionary?: Dictionary;
}

/**
 * 小说列表页面 - 使用 <ul><li><a> 结构，SEO 友好
 * 简单响应式设计，适配移动端和桌面端
 */
export default function NovelsListPage({ novels, locale, dictionary }: NovelsListPageProps) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 py-8 px-4 md:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* 页面标题 */}
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            All Novels
          </h1>
          <p className="text-slate-600 text-sm md:text-base">
            Discover {novels.length} amazing stories
          </p>
        </header>

        {/* 小说列表 - 使用 ul/li/a 结构 */}
        <nav aria-label="Novels list">
          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-6">
            {novels.map((novel) => (
              <li key={novel.id} className="list-none">
                <Link 
                  href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id, SeoPageType.NOVEL_DETAIL)}`}
                  className="block group"
                  title={novel.title}
                >
                  {/* 封面图片 - 缩小尺寸 */}
                  <div className="relative w-full aspect-[2/3] mb-2 overflow-hidden rounded-lg shadow-sm group-hover:shadow-md transition-shadow duration-300">
                    <ImageWithFallback
                      width={160}
                      height={240}
                      src={novel.cover}
                      alt={novel.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      fallbackClassName="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300"
                    />
                    {/* 悬浮效果 */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>

                  {/* 标题 - 加大字体 */}
                  <h2 className="text-[1.4rem] leading-[1.8rem] md:text-base font-bold text-slate-900 line-clamp-2 group-hover:text-[var(--color-primary)] transition-colors duration-300 mb-1">
                    {novel.title}
                  </h2>

                  {/* 作者 - 加大字体 */}
                  {novel.author && (
                    <p className="text-[1.2rem] md:text-xs text-slate-500 line-clamp-1 mb-1">
                      {novel.author}
                    </p>
                  )}

                  {/* 标签 - 加大字体 */}
                  {novel.tagList && novel.tagList.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {novel.tagList.slice(0, 2).map((tag, index) => (
                        <span
                          key={index}
                          className="inline-block px-[0.6rem] py-[0.2rem] text-[1.1rem] md:text-xs bg-[var(--color-primary)]/10 text-[var(--color-primary)] rounded"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* 空状态 */}
        {novels.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              No novels available
            </h3>
            <p className="text-slate-600">
              Check back later for new content
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

'use client';

import { ConfigData, HomeData, HomeListItem } from '@/types/api';
import { useEffect } from 'react';
import PromoBanner from './components/PromoBanner';
import { Style1, Style2, Style3 } from './sections/MobileCommon';
import Link from 'next/link';
import { Dictionary } from '@/lib/dictionaries';
import { formatRoutePath } from '@/lib/util';

interface MobileHomePageProps {
  config?: ConfigData | null;
  homeData?: HomeData | null;
  homeList?: HomeListItem[];
  locale: string;
  homeId?: string;
  dictionary?: Dictionary;
}

/**
 * 移动端首页
 * 参考图片中的移动端布局
 */
export default function MobileHomePage({ homeData, homeList, locale, homeId, dictionary }: MobileHomePageProps) {
  const firstHomeId = homeId?.split('_')[1];

  // 客户端滚动逻辑 - 在同一个组件中使用 React 钩子
  useEffect(() => {

    if (!firstHomeId) return;

    const scrollToActiveCategory = () => {
      const activeCategory = document.getElementById('active-category');
      if (activeCategory) {
        activeCategory.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }
    };

    // 延迟执行，确保 DOM 完全渲染
    const timer = setTimeout(scrollToActiveCategory, 100);

    return () => clearTimeout(timer);
  }, [firstHomeId]);


  return (
    <div className="min-h-screen bg-[#F8F9F9]">
      <section className="px-[1.6rem] py-[1.2rem] whitespace-nowrap overflow-x-auto">
        {homeList?.map((item) => (
          <Link
            id={firstHomeId === item.id ? 'active-category' : undefined}
            href={`/${locale}/stories/${formatRoutePath(item.title, item.id)}`}
            className={`rounded-[0.8rem] p-[1.2rem] inline-block mr-[1.2rem] ${firstHomeId === item.id ? 'bg-[var(--color-primary)] text-white' : 'bg-[#F4F5F6]'}`}
            key={item.id}
          >
            <span className={`text-[var(--color-primary)] text-[1.5rem] font-bold ${firstHomeId === item.id ? 'text-white' : ''}`}> {item.title} </span>
          </Link>
        ))}
      </section>
      {/* 分类区域 */}
      {homeData?.columnList.map((column) => {
        switch (column.style) {
          case 1:
            return <Style1 key={column.columnId} title={column.name} category={`column-${column.columnId}`} columnData={column} locale={locale} />

          case 2:
            return <Style2 key={column.columnId} title={column.name} category={`column-${column.columnId}`} columnData={column} locale={locale} />

          case 3:
            return <Style3 key={column.columnId} title={column.name} category={`column-${column.columnId}`} columnData={column} locale={locale} />

          default:
            return <Style1 key={column.columnId} title={column.name} category={`column-${column.columnId}`} columnData={column} locale={locale} />
        }
      })}

      {/* SEO 友好的小说目录链接 */}
      <section className="bg-white py-[2rem] px-[1.6rem] mb-[1rem]">
        <Link 
          href={`/${locale}/novels`}
          className="block w-full text-center py-[1.2rem] bg-[var(--color-primary)] text-white rounded-[0.8rem] font-bold text-[1.5rem] hover:opacity-90 transition-opacity"
        >
          Browse All Novels
        </Link>
      </section>

      <PromoBanner dictionary={dictionary} lang={locale} />
    </div>
  );
}
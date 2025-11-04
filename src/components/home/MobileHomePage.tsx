'use client';

import { ConfigData, HomeData, HomeListItem } from '@/types/api';
import { useEffect } from 'react';
import PromoBanner from './components/PromoBanner';
import { Style1, Style2, Style3 } from './sections/MobileCommon';
import Link from 'next/link';
import { Dictionary } from '@/lib/dictionaries';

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
    console.log('🔵 客户端 useEffect 执行 - 只在浏览器中执行');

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

  // 这个 console.log 会在服务端和客户端都执行
  console.log('🟢 组件函数执行 - 服务端和客户端都会执行');

  return (
    <div className="min-h-screen bg-[#F8F9F9]">
      <section className="px-[1.6rem] py-[1.2rem] whitespace-nowrap overflow-x-auto">
        {homeList?.map((item) => (
          <Link
            id={firstHomeId === item.id ? 'active-category' : undefined}
            href={`/${locale}/stories/${item.title.replaceAll(' ', '-')}_${item.id}`}
            className={`rounded-[0.8rem] p-[1.2rem] inline-block mr-[1.2rem] ${firstHomeId === item.id ? 'bg-[var(--color-primary)] text-white' : 'bg-[#F4F5F6]'}`}
            key={item.id}
          >
            <span className={`text-[var(--color-primary)] text-[1.2rem] font-bold ${firstHomeId === item.id ? 'text-white' : ''}`}> {item.title} </span>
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

      <span className='hidden bg-[var(--color-primary)] bg-[#F4F5F6]'></span>

      <PromoBanner dictionary={dictionary} />
    </div>
  );
}
  
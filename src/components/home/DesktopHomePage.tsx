'use client';

import { ConfigData, HomeData, HomeListItem } from '@/types/api';
import { Style1, Style2, Style3 } from './sections/DesktopCommon';
import { Dictionary } from '@/lib/dictionaries';
import { useTranslation } from '@/hooks/useTranslation';
import { appConfig } from '@/lib/app-config';

interface DesktopHomePageProps {
  config?: ConfigData | null;
  homeData?: HomeData | null;
  locale: string;
  homeList?: HomeListItem[];
  homeId?: string;
  dictionary?: Dictionary;
}

/**
 * PC端首页 - 现代化设计，与小说详情页风格一致
 * 采用毛玻璃效果、渐变装饰、微妙动效等现代设计元素
 */
export default function DesktopHomePage({ homeData, locale, dictionary }: DesktopHomePageProps) {
  const { t } = useTranslation({ dictionary });
  const welcomeTitle = t('site.welcomeTitle', { siteName: appConfig.appName });
  const welcomeSubtitle = t('site.welcomeSubtitle', { siteName: appConfig.appName });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 pt-16">
      {/* 页面头部装饰 */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-primary)]/5 via-transparent to-[var(--color-primary-light)]/5"></div>
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[var(--color-primary)]/3 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-20 right-1/4 w-64 h-64 bg-[var(--color-primary-light)]/4 rounded-full blur-2xl opacity-30 animate-pulse delay-1000"></div>
      </div>

      <main className="relative max-w-7xl mx-auto px-6 py-12" role="main">
        {/* 页面标题区域 */}
        <header className="text-center mb-16">
          <div className="relative inline-block">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-primary-light)] to-[var(--color-primary-dark)] bg-clip-text text-transparent mb-4">
              {welcomeTitle}
            </h1>
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
          </div>
          <p className="text-slate-600 text-lg mt-6 max-w-2xl mx-auto leading-relaxed">
            {welcomeSubtitle}
          </p>
        </header>

        {/* 小说分类区域 */}
        <section className="space-y-12" aria-label={t('home.novelSections')}>
          {homeData?.columnList.map((column, index) => {
            // 为每个区块添加渐入动画延迟
            const animationDelay = `${index * 200}ms`;
            
            const commonProps = {
              key: column.columnId,
              title: column.name,
              category: `column-${column.columnId}`,
              columnData: column,
              locale,
              dictionary,
              animationDelay
            };

            switch (column.style) {
              case 1:
                return <Style1 {...commonProps} key={column.columnId}/>
              case 2:
                return <Style2 {...commonProps} key={column.columnId} />
              case 3:
                return <Style3 {...commonProps} key={column.columnId} />
              default:
                return <Style1 {...commonProps} key={column.columnId} />
            }
          })}
        </section>

        {/* 底部装饰 */}
        <footer className="mt-20 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full border border-slate-200/60 shadow-sm">
            <div className="w-2 h-2 bg-[var(--color-primary)] rounded-full animate-pulse"></div>
            <span className="text-slate-600 text-sm font-medium">
              {t('home.exploreMore') || 'Explore more amazing stories'}
            </span>
            <div className="w-2 h-2 bg-[var(--color-primary-light)] rounded-full animate-pulse delay-500"></div>
          </div>
        </footer>
      </main>
    </div>
  );
}

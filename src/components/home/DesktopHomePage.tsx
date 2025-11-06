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

      {/* 页面标题区域 */}
      <header className="flex items-center flex-col justify-center relative bg-[url('/images/home-banner.png')] bg-cover bg-center bg-no-repeat h-[15.83vw]">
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

      <main className="relative max-w-7xl mx-auto px-6 py-12" role="main">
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
                return <Style1 {...commonProps} key={column.columnId} />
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

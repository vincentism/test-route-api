import { ConfigData, HomeData, HomeListItem } from '@/types/api';
import { Style1, Style2, Style3 } from './sections/DesktopCommon';

type Dictionary = Record<string, any>;

interface DesktopHomePageProps {
  config?: ConfigData | null;
  homeData?: HomeData | null;
  locale: string;
  homeList?: HomeListItem[];
  homeId?: string;
  dictionary?: Dictionary;
}

/**
 * PC端首页
 * 使用更宽的布局和不同的组件排列
 */
export default function DesktopHomePage({ homeData, locale }: DesktopHomePageProps) {
  return (
    <div className="min-h-screen bg-white pt-16">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* 所有小说区域 */}
        <section>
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
        </section>
      </main>

    </div>
  );
}

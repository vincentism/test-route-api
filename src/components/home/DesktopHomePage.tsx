import { ConfigData, HomeData } from '@/types/api';
import AllNovelSection from './sections/AllNovelSection';
import CategorySection from './sections/CategorySection';
import TrendingSection from './sections/TrendingSection';

interface DesktopHomePageProps {
  config?: ConfigData | null;
  homeData?: HomeData | null;
  locale: string;
}

/**
 * PC端首页
 * 使用更宽的布局和不同的组件排列
 */
export default function DesktopHomePage({ config, homeData, locale }: DesktopHomePageProps) {
  return (
    <div className="min-h-screen bg-white">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 配置信息显示 */}
        {config && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">应用配置</h2>
            {/* 这里可以添加配置显示逻辑 */}
          </div>
        )}

        {/* 热门推荐区域 */}
        <section className="mb-8">
          <TrendingSection deviceType="desktop" homeData={homeData} />
        </section>

        {/* 分类区域 - 网格布局 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {homeData?.columnList.map((column, index) => (
            <CategorySection 
              key={column.columnId}
              title={column.name} 
              deviceType="desktop"
              category={`column-${column.columnId}`}
              columnData={column}
              locale={locale}
            />
          ))}
        </div>

        {/* 所有小说区域 */}
        <section>
          <AllNovelSection deviceType="desktop" homeData={homeData} />
        </section>
      </main>
    </div>
  );
}

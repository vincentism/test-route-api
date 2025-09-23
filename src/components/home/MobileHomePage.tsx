import { ConfigData, HomeData, HomeListItem } from '@/types/api';
import Link from 'next/link';
import { Style1, Style2, Style3 } from './sections/MobileCommon';
interface MobileHomePageProps {
  config?: ConfigData | null;
  homeData?: HomeData | null;
  homeList?: HomeListItem[];
  locale: string;
}

/**
 * 移动端首页
 * 参考图片中的移动端布局
 */
export default function MobileHomePage({ config, homeData, homeList, locale }: MobileHomePageProps) {
  return (
    <div className="min-h-screen bg-[#F8F9F9]">
      <section className="px-[1.6rem] py-[1.2rem] whitespace-nowrap overflow-x-auto">
        {homeList?.map((item) => (
          <Link href={`/${locale}/stories/${item.title.replaceAll(' ', '-')}_${item.id}`} className="bg-[#F4F5F3] rounded-[0.8rem] p-[1.2rem] inline-block mr-[1.2rem]" key={item.id}>
            <span className='text-[#FF598A] text-[1.2rem] font-bold'> {item.title}</span>
          </Link>
        ))}
      </section>
      {/* 分类区域 */}
      {homeData?.columnList.map((column, index) => {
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
    </div>
  );
}

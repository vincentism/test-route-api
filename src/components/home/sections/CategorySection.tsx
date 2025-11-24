import ImageWithFallback from '@/components/common/ImageWithFallback';
import { ColumnItem } from '@/types/api';
import { DeviceType } from '@/types/device';
import Link from 'next/link';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';
import { formatRoutePath } from '@/lib/util';
import { SeoPageType } from '@/lib/app-config';

interface CategorySectionProps {
  title: string;
  deviceType: DeviceType;
  category: string;
  columnData?: ColumnItem;
  locale: string;
  dictionary?: Dictionary;
}

/**
 * 分类区域
 * 移动端：横向滚动
 * PC端：网格布局
 */



export default function CategorySection({ title, deviceType, columnData, locale, dictionary }: CategorySectionProps) {
  const isMobile = deviceType === 'mobile';
  const { t } = useTranslation({ dictionary });

  // 获取小说数据
  const novels = columnData?.novelList || [];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        <a href="#" className="text-blue-600 text-sm">{t('common.more')}</a>
      </div>

      {novels.length > 0 ? (
        isMobile ? (
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {novels.map((novel) => (
              <Link
                key={novel.id}
                href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id, SeoPageType.NOVEL_DETAIL)}`}
                className="flex-shrink-0 w-32 block hover:opacity-90 transition-opacity"
              >
                <div className="aspect-w-3 aspect-h-4 bg-gray-200 rounded-lg mb-2">
                  <ImageWithFallback
                    width={128}
                    height={160}
                    src={novel.cover}
                    alt={novel.title}
                    className="w-full h-40 object-cover rounded-lg"
                    fallbackClassName="w-full h-40 bg-gray-300 rounded-lg"
                  />
                </div>
                <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
                  {novel.title}
                </h3>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {novels.map((novel) => (
              <Link
                key={novel.id}
                href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id, SeoPageType.NOVEL_DETAIL)}`}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow block"
              >
                <div className="aspect-w-3 aspect-h-4 bg-gray-200 rounded-t-lg">
                  <ImageWithFallback
                    width={200}
                    height={192}
                    src={novel.cover}
                    alt={novel.title}
                    className="w-full h-48 object-cover rounded-t-lg"
                    fallbackClassName="w-full h-48 bg-gray-300 rounded-t-lg"
                  />
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-sm mb-2 line-clamp-2">
                    {novel.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )
      ) : (
        <div className="text-center py-8 text-gray-500">
          No novels available in this category
        </div>
      )}
    </div>
  );
}


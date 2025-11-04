import ImageWithFallback from '@/components/common/ImageWithFallback';
import { HomeData } from '@/types/api';
import { DeviceType } from '@/types/device';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';

interface AllNovelSectionProps {
  deviceType: DeviceType;
  homeData?: HomeData | null;
  dictionary?: Dictionary;
}

/**
 * 所有小说区域
 * 移动端：列表布局
 * PC端：网格布局
 */
export default function AllNovelSection({ deviceType, homeData, dictionary }: AllNovelSectionProps) {
  const isMobile = deviceType === 'mobile';
  const { t } = useTranslation({ dictionary });

  // 获取所有小说数据，合并所有 columnList 中的 novelList
  const allNovels = homeData?.columnList.flatMap(column => column.novelList) || [];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-900">{t('common.allNovels')}</h2>
        <a href="#" className="text-blue-600 text-sm">{t('common.more')}</a>
      </div>

      {isMobile ? (
        <div className="space-y-4">
          {allNovels.map((novel) => (
            <div key={novel.id} className="flex bg-white rounded-lg shadow p-3">
              <div className="w-16 h-20 bg-gray-200 rounded-lg mr-3 flex-shrink-0">
                <ImageWithFallback
                  width={64}
                  height={80}
                  src={novel.cover}
                  alt={novel.title}
                  className="w-full h-full object-cover rounded-lg"
                  fallbackClassName="w-full h-full bg-gray-300 rounded-lg"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm text-gray-900 line-clamp-2 mb-1">
                  {novel.title}
                </h3>
                <p className="text-xs text-gray-500 line-clamp-2 mb-2">
                  {novel.author || 'Unknown Author'}
                </p>
                <div className="flex flex-wrap gap-1">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">Novel</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allNovels.map((novel) => (
            <div key={novel.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="aspect-w-3 aspect-h-4 bg-gray-200 rounded-t-lg">
                <ImageWithFallback
                  width={300}
                  height={192}
                  src={novel.cover}
                  alt={novel.title}
                  className="w-full h-48 object-cover rounded-t-lg"
                  fallbackClassName="w-full h-48 bg-gray-300 rounded-t-lg"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-2">{novel.title}</h3>
                <p className="text-gray-600 text-sm mb-2">{novel.author || 'Unknown Author'}</p>
                <div className="flex flex-wrap gap-1">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">Novel</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

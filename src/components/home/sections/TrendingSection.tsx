import ImageWithFallback from '@/components/common/ImageWithFallback';
import { HomeData } from '@/types/api';
import { DeviceType } from '@/types/device';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';

interface TrendingSectionProps {
  deviceType: DeviceType;
  homeData?: HomeData | null;
  dictionary?: Dictionary;
}

/**
 * 热门推荐区域
 * 移动端：横向滚动
 * PC端：网格布局
 */
export default function TrendingSection({ deviceType, homeData, dictionary }: TrendingSectionProps) {
  const isMobile = deviceType === 'mobile';
  const { t } = useTranslation({ dictionary });

  // 获取 banner 数据
  const banners = homeData?.bannerList || [];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center">
          <svg className="w-5 h-5 text-yellow-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <h2 className="text-lg font-bold text-gray-900">{t('navigation.trending')}</h2>
        </div>
        <a href="#" className="text-blue-600 text-sm">{t('common.more')}</a>
      </div>

      {banners.length > 0 ? (
        isMobile ? (
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {banners.map((banner) => (
              <div key={banner.value} className="flex-shrink-0 w-32">
                <div className="aspect-w-3 aspect-h-4 bg-gray-200 rounded-lg mb-2">
                  <ImageWithFallback
                    width={128}
                    height={160}
                    src={banner.cover}
                    alt={banner.name}
                    className="w-full h-40 object-cover rounded-lg"
                    fallbackClassName="w-full h-40 bg-gray-300 rounded-lg"
                  />
                </div>
                <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
                  {banner.name}
                </h3>
                <div className="flex flex-wrap gap-1 mt-1">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">Banner</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {banners.map((banner) => (
              <div key={banner.value} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="aspect-w-3 aspect-h-4 bg-gray-200 rounded-t-lg">
                  <ImageWithFallback
                    width={200}
                    height={192}
                    src={banner.cover}
                    alt={banner.name}
                    className="w-full h-48 object-cover rounded-t-lg"
                    fallbackClassName="w-full h-48 bg-gray-300 rounded-t-lg"
                  />
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-sm mb-2 line-clamp-2">
                    {banner.name}
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">Banner</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="text-center py-8 text-gray-500">
          No trending content available
        </div>
      )}
    </div>
  );
}

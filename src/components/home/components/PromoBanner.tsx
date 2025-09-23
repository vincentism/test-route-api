import { HomeData } from '@/types/api';

interface PromoBannerProps {
  homeData?: HomeData | null;
}

/**
 * 推广横幅组件
 * 移动端专用
 */
export default function PromoBanner({ homeData }: PromoBannerProps) {
  // 获取第一个 banner 作为推广横幅
  const banner = homeData?.bannerList?.[0];
  
  if (!banner) {
    return null;
  }
  
  return (
    <div className="mx-4 mb-4">
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg p-4 relative overflow-hidden">
        <button className="absolute top-2 right-2 text-white z-10">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
        
        {/* 背景图片 */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${banner.cover})` }}
        />
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="text-white">
            <p className="text-sm font-medium">{banner.name}</p>
            <p className="text-xs opacity-90">Explore all books for free</p>
          </div>
          <button className="bg-white text-pink-500 px-4 py-2 rounded-lg text-sm font-medium flex items-center hover:bg-gray-100 transition-colors">
            Open
            <svg className="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

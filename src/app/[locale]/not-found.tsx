import { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { getDictionary } from '@/lib/dictionaries';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { Locale } from '@/lib/i18n';
import { getPlatformConfig } from '@/lib/app-config';
import BaseLayout from '@/components/layout/BaseLayout';
import Icon from '@/components/common/Icon';

interface NotFoundPageProps {
  params?: Promise<{
    locale?: Locale;
  }>;
}

/**
 * 生成 404 页面的 SEO 元数据
 */
export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const deviceInfo = getDeviceFromHeaders(headersList);
  const platformConfig = getPlatformConfig(deviceInfo);

  return {
    title: `404 - Page Not Found | ${platformConfig.appName}`,
    description: `The page you're looking for doesn't exist. Return to ${platformConfig.appName} homepage.`,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title: `404 - Page Not Found | ${platformConfig.appName}`,
      description: `The page you're looking for doesn't exist. Return to ${platformConfig.appName} homepage.`,
      type: 'website',
    },
  };
}

/**
 * 404 页面组件
 * 当用户访问不存在的页面时显示
 */
export default async function NotFound({ params }: NotFoundPageProps) {
  const headersList = await headers();
  // 优先从 params 获取，如果不存在则从 headers 获取（middleware 设置的 x-locale）
  let locale: Locale = 'en';
  if (params) {
    try {
      const resolvedParams = await params;
      locale = resolvedParams.locale || (headersList.get('x-locale') as Locale) || 'en';
    } catch {
      // 如果 params 解析失败，从 headers 获取
      locale = (headersList.get('x-locale') as Locale) || 'en';
    }
  } else {
    locale = (headersList.get('x-locale') as Locale) || 'en';
  }
  
  // 获取设备信息和平台配置
  const deviceInfo = getDeviceFromHeaders(headersList);
  const platformConfig = getPlatformConfig(deviceInfo);
  const isMobile = deviceInfo.type === 'mobile';
  
  // 获取翻译字典
  const dictionary = await getDictionary(locale);
  
  // 获取错误页面的翻译文本
  const error404 = dictionary.error?.['404' as keyof typeof dictionary.error] as {
    title?: string;
    subtitle?: string;
    description?: string;
    backToHome?: string;
  } | undefined;

  const errorTexts = {
    title: error404?.title || 'Page Not Found',
    subtitle: error404?.subtitle || "Oops! The page you're looking for doesn't exist.",
    description: error404?.description || "The page you're trying to access may have been moved, deleted, or never existed.",
    backToHome: error404?.backToHome || 'Back to Home',
  };

  return (
    <BaseLayout 
      deviceType={deviceInfo.type} 
      dictionary={dictionary} 
      platformConfig={platformConfig}
    >
      <div className="min-h-screen flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className={`w-full max-w-2xl text-center ${isMobile ? 'px-4' : 'px-8'}`}>
          {/* 错误代码显示 */}
          <div className="mb-8">
            <h1 
              className={`font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#C74AFC] via-[#8454FD] to-[#6366f1] ${
                isMobile ? 'text-7xl' : 'text-9xl'
              }`}
              style={{
                backgroundImage: 'linear-gradient(135deg, #C74AFC, #8454FD, #6366f1)',
              }}
            >
              404
            </h1>
          </div>

          {/* 图标装饰 */}
          <div className="mb-6 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 bg-gradient-to-br from-[#C74AFC]/20 to-[#8454FD]/20 rounded-full blur-xl"></div>
              </div>
              <div className="relative">
                <Icon 
                  name="book" 
                  size={isMobile ? 64 : 80} 
                  className="text-[#C74AFC]"
                />
              </div>
            </div>
          </div>

          {/* 标题和副标题 */}
          <h2 className={`font-semibold text-gray-900 dark:text-gray-100 mb-3 ${
            isMobile ? 'text-2xl' : 'text-3xl'
          }`}>
            {errorTexts.title}
          </h2>
          
          <p className={`text-gray-600 dark:text-gray-400 mb-4 ${
            isMobile ? 'text-base' : 'text-lg'
          }`}>
            {errorTexts.subtitle}
          </p>

          {/* 描述文本 */}
          <p className={`text-gray-500 dark:text-gray-500 mb-8 ${
            isMobile ? 'text-sm' : 'text-base'
          }`}>
            {errorTexts.description}
          </p>

          {/* 返回首页按钮 */}
          <div className="flex justify-center">
            <Link
              href={`/${locale}`}
              className={`
                inline-flex items-center justify-center gap-2
                px-6 py-3
                font-medium text-white
                bg-gradient-to-r from-[#C74AFC] to-[#8454FD]
                hover:from-[#B541E6] hover:to-[#7A4AE8]
                rounded-lg
                transition-all duration-300
                shadow-lg hover:shadow-xl
                transform hover:-translate-y-0.5
                ${isMobile ? 'text-base' : 'text-lg'}
              `}
            >
              <Icon name="home" size={20} />
              <span>{errorTexts.backToHome}</span>
            </Link>
          </div>

          {/* 装饰性元素 */}
          <div className="mt-12 flex justify-center gap-2 opacity-30">
            <div className="w-2 h-2 bg-[#C74AFC] rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-[#8454FD] rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-[#6366f1] rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}


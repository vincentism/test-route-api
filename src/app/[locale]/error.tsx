'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Icon from '@/components/common/Icon';
import { Locale } from '@/lib/i18n';
import { Dictionary } from '@/lib/dictionaries';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * 500 错误页面组件
 * 当应用发生运行时错误时显示
 * 注意：这是一个客户端组件，用于捕获客户端错误
 */
export default function Error({ error, reset }: ErrorPageProps) {
  const params = useParams();
  const locale = (params?.locale as Locale) || 'en';
  const [dictionary, setDictionary] = useState<Dictionary | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // 客户端加载字典
  useEffect(() => {
    // 动态导入字典
    import(`@/locales/${locale}.json`)
      .then((module) => {
        setDictionary(module.default as Dictionary);
      })
      .catch(() => {
        // 如果加载失败，尝试加载英文
        import('@/locales/en.json')
          .then((module) => {
            setDictionary(module.default as Dictionary);
          })
          .catch(() => {
            setDictionary(null);
          });
      });

    // 检测设备类型
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [locale]);

  // 获取错误页面的翻译文本
  const error500 = dictionary?.error?.['500' as keyof typeof dictionary.error] as {
    title?: string;
    subtitle?: string;
    description?: string;
    retry?: string;
    backToHome?: string;
  } | undefined;

  const errorTexts = {
    title: error500?.title || 'Server Error',
    subtitle: error500?.subtitle || "Something went wrong on our end.",
    description: error500?.description || "We're experiencing some technical difficulties. Please try again later.",
    retry: error500?.retry || 'Try Again',
    backToHome: error500?.backToHome || 'Back to Home',
  };

  // 记录错误信息（开发环境）
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error details:', error);
    }
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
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
            500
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
                name="settings" 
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

        {/* 操作按钮组 */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          {/* 重试按钮 */}
          <button
            onClick={reset}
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
              ${isMobile ? 'text-base w-full sm:w-auto' : 'text-lg'}
            `}
          >
            <Icon name="check" size={20} />
            <span>{errorTexts.retry}</span>
          </button>

          {/* 返回首页按钮 */}
          <Link
            href={`/${locale}`}
            className={`
              inline-flex items-center justify-center gap-2
              px-6 py-3
              font-medium text-gray-700 dark:text-gray-300
              bg-white dark:bg-gray-800
              border border-gray-300 dark:border-gray-700
              hover:bg-gray-50 dark:hover:bg-gray-700
              rounded-lg
              transition-all duration-300
              shadow-md hover:shadow-lg
              transform hover:-translate-y-0.5
              ${isMobile ? 'text-base w-full sm:w-auto' : 'text-lg'}
            `}
          >
            <Icon name="home" size={20} />
            <span>{errorTexts.backToHome}</span>
          </Link>
        </div>

        {/* 错误详情（仅开发环境显示） */}
        {process.env.NODE_ENV === 'development' && error.message && (
          <div className="mt-8 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-left">
            <p className="text-sm font-medium text-red-800 dark:text-red-200 mb-2">
              Error Details (Development Only):
            </p>
            <p className="text-xs text-red-600 dark:text-red-400 font-mono break-all">
              {error.message}
            </p>
            {error.digest && (
              <p className="text-xs text-red-500 dark:text-red-500 mt-2">
                Error ID: {error.digest}
              </p>
            )}
          </div>
        )}

        {/* 装饰性元素 */}
        <div className="mt-12 flex justify-center gap-2 opacity-30">
          <div className="w-2 h-2 bg-[#C74AFC] rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-[#8454FD] rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 bg-[#6366f1] rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    </div>
  );
}


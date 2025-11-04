'use client';

import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import QRCode from './QRCode';
import Icon from './Icon';
import { useTranslation } from '@/hooks/useTranslation';
import { AppPlatform } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';

interface AppDownloadFloatingProps {
  layout?: 'modern' | 'elegant' | 'minimal'; // 三种布局风格
  locale?: string; // 预留参数
  currentUrl?: string; // 自定义URL，默认自动获取
  platformConfig?: AppPlatform; // 平台配置，用于显示对应的 logo
  dictionary: Dictionary;
}

// 暴露给父组件的方法接口
export interface AppDownloadFloatingRef {
  triggerExpand: () => void;
}

/**
 * App下载引导浮动组件 - 女性向小说阅读网站
 * 
 * 三种布局风格：
 * 1. modern - 现代活泼风格，适合年轻用户
 * 2. elegant - 优雅精致风格，适合成熟用户
 * 3. minimal - 极简清新风格，低调不打扰
 */
const AppDownloadFloating = forwardRef<AppDownloadFloatingRef, AppDownloadFloatingProps>(({ 
  layout = 'modern', 
  locale: _locale, 
  currentUrl,
  platformConfig,
  dictionary
}, ref) => {
  const { t } = useTranslation({ dictionary: dictionary });
  // 防止未使用警告
  void _locale;
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const componentRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 暴露给父组件的方法
  useImperativeHandle(ref, () => ({
    triggerExpand: () => {
      setIsExpanded(true);
      setHasInteracted(true);
    }
  }));

  // 监听来自 DesktopHeader 的展开事件
  useEffect(() => {
    const handleTriggerExpand = () => {
      setIsExpanded(true);
      setHasInteracted(true);
    };

    window.addEventListener('triggerAppDownloadExpand', handleTriggerExpand);

    return () => {
      window.removeEventListener('triggerAppDownloadExpand', handleTriggerExpand);
    };
  }, []);

  // 获取当前页面URL
  const getCurrentUrl = () => {
    if (currentUrl) return currentUrl;
    if (typeof window !== 'undefined') {
      return window.location.href;
    }
    return '';
  };

  // 从翻译获取文案，提供默认值
  const getCopywriting = () => {
    try {
      const key = `appDownload.descriptions.${layout}`;
      const descs = t(key);
      if (descs && descs !== key && Array.isArray(descs)) {
        return descs as string[];
      }
    } catch {
      // 忽略错误
    }
    return ['Download the app for a better reading experience'];
  };

  const copywriting = getCopywriting();
  const [randomCopy, setRandomCopy] = useState<string>(copywriting[0]);
  
  // 当翻译更新时更新文案
  useEffect(() => {
    if (copywriting.length > 0) {
      setRandomCopy(copywriting[0]);
    }
  }, [copywriting]);

  // 每10秒随机切换文案（仅在展开状态下）
  useEffect(() => {
    if (isExpanded) {
      timerRef.current = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * copywriting.length);
        setRandomCopy(copywriting[randomIndex]);
      }, 10000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isExpanded, copywriting]);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (componentRef.current && !componentRef.current.contains(event.target as Node)) {
        if (isExpanded) {
          setIsExpanded(false);
        }
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExpanded]);

  // 处理展开/收起
  const handleToggle = () => {
    setIsExpanded(!isExpanded);
    setHasInteracted(true);
  };

  // 下载按钮点击事件
  const handleDownload = () => {
    console.log('Download App');
  };

  // 根据布局返回不同的样式类
  const getLayoutStyles = () => {
    switch (layout) {
      case 'elegant':
        return {
          button: 'bg-gradient-to-br from-[var(--color-primary)] via-[var(--color-primary-light)] to-[var(--color-primary-dark)]',
          card: 'from-purple-50 via-pink-50 to-rose-50',
          text: 'text-gray-800',
          accent: 'text-purple-600'
        };
      case 'minimal':
        return {
          button: 'bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)]',
          card: 'from-blue-50 via-cyan-50 to-indigo-50',
          text: 'text-gray-700',
          accent: 'text-blue-600'
        };
      default: // modern
        return {
          button: 'bg-gradient-to-br from-[var(--color-primary)] via-[var(--color-primary-light)] to-[var(--color-primary-dark)]',
          card: 'from-pink-50 via-rose-50 to-fuchsia-50',
          text: 'text-gray-800',
          accent: 'text-pink-600'
        };
    }
  };

  const styles = getLayoutStyles();

  // 获取标题
  const getTitle = () => {
    const key = `appDownload.titles.${layout}`;
    const title = t(key);
    return title !== key ? title : 'Download App';
  };

  // 获取按钮文本
  const getButtonText = () => {
    if (layout === 'elegant') {
      const text = t('appDownload.elegantDownload');
      return text !== 'appDownload.elegantDownload' ? text : 'Download';
    }
    if (layout === 'minimal') {
      const text = t('appDownload.download');
      return text !== 'appDownload.download' ? text : 'Download';
    }
    const text = t('appDownload.downloadNow');
    return text !== 'appDownload.downloadNow' ? text : 'Download Now';
  };
  
  // 获取提示文本
  const getTooltipText = () => {
    const text = t('appDownload.tooltip');
    return text !== 'appDownload.tooltip' ? text : 'Open in App';
  };

  return (
    <div 
      ref={componentRef}
      className={`fixed bottom-8 right-8 z-50 transition-all duration-500 ease-out ${
        isExpanded ? 'translate-x-0' : ''
      }`}
    >
      {/* 展开后的完整卡片 */}
      {isExpanded ? (
        <div 
          className={`
            bg-gradient-to-br ${styles.card}
            rounded-2xl shadow-2xl p-6 w-80
            border border-white/50 backdrop-blur-sm
            animate-fadeInUp relative
          `}
          style={{
            boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.5) inset'
          }}
        >
          {/* 关闭按钮 */}
          <button
            onClick={handleToggle}
            className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/80 hover:bg-white transition-colors flex items-center justify-center group"
          >
            <Icon name="close" size={14} className="text-gray-600 group-hover:text-gray-900" />
          </button>

          {/* Modern布局：二维码在左侧，内容在右侧 */}
          {layout === 'modern' && (
            <div className="space-y-4">
              <div className="flex gap-4">
                {/* 二维码区域 */}
                <div className="flex-shrink-0">
                  <div className="bg-white rounded-xl p-2 shadow-md">
                    <QRCode url={getCurrentUrl()} size={150} platformConfig={platformConfig} showScanText={false} />
                  </div>
                </div>
                
                {/* 文案区域 */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-semibold mb-2 text-gray-900">
                      📱 {getTitle()}
                    </h3>
                    <p className="text-sm leading-relaxed text-gray-600">
                      {randomCopy}
                    </p>
                  </div>
                  <button
                    onClick={handleDownload}
                    className={`w-full ${styles.button} text-white font-semibold py-2.5 px-4 rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105 mt-3`}
                  >
                    {getButtonText()}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Elegant布局：垂直排列，二维码在上方 */}
          {layout === 'elegant' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 text-center">
                {getTitle()}
              </h3>
              
              {/* 二维码居中 */}
              <div className="flex justify-center items-center">
                <div className="bg-white rounded-xl p-3 shadow-md ">
                  <QRCode url={getCurrentUrl()} size={180} platformConfig={platformConfig} showScanText={false} />
                </div>
              </div>
              
              {/* 优雅文案 */}
              <p className="text-sm leading-relaxed text-gray-700 italic text-center">
                {randomCopy}
              </p>
              
              {/* 下载按钮 */}
              <button
                onClick={handleDownload}
                className={`w-full ${styles.button} text-white font-semibold py-3 px-6 rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105`}
              >
                {getButtonText()}
              </button>
            </div>
          )}

          {/* Minimal布局：极简风格 */}
          {layout === 'minimal' && (
            <div className="space-y-4">
              <h3 className="text-base font-medium text-gray-900 text-center">
                {getTitle()}
              </h3>
              
              {/* 文案 */}
              <p className="text-sm leading-relaxed text-gray-600 text-center">
                {randomCopy}
              </p>
              
              <div className="flex items-center justify-center gap-3">
                {/* 二维码居中 */}
                <div className="flex-shrink-0">
                  <div className="bg-white rounded-lg p-1.5 shadow-sm">
                    <QRCode url={getCurrentUrl()} size={80} platformConfig={platformConfig} showScanText={false} />
                  </div>
                </div>
                
                {/* 下载按钮 */}
                <button
                  onClick={handleDownload}
                  className={`flex-1 ${styles.button} text-white font-medium py-2.5 px-4 rounded-lg hover:shadow-md transition-all duration-200`}
                >
                  {getButtonText()}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* 收起状态：小图标 */
        <button
          onClick={handleToggle}
          onMouseEnter={handleToggle}
          className={`
            relative w-14 h-14 rounded-2xl ${styles.button}
            shadow-lg hover:shadow-xl
            flex items-center justify-center
            transition-all duration-300 hover:scale-110
            group cursor-pointer
            ${!hasInteracted ? 'animate-pulse-slow' : ''}
          `}
          style={{
            animation: !hasInteracted ? 'breathing 3s ease-in-out infinite' : 'none'
          }}
        >
          {/* 图标或文字 */}
          <div className="text-white font-bold text-xl">📱</div>
          
          {/* 悬停提示 */}
          <div className="absolute bottom-full right-0 mb-2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {getTooltipText()}
            <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
          </div>

          {/* 呼吸灯效果 */}
          <div className="absolute inset-0 rounded-2xl border-2 border-white/50 animate-ping opacity-20"></div>
        </button>
      )}

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes breathing {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 10px 30px rgba(236, 72, 153, 0.4);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 15px 40px rgba(236, 72, 153, 0.6);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.4s ease-out;
        }
      `}</style>
    </div>
  );
});

AppDownloadFloating.displayName = 'AppDownloadFloating';

export default AppDownloadFloating;

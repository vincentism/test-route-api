'use client';

import { Dictionary } from '@/lib/dictionaries';
import { AppPlatform } from '@/types/api';
import { useTranslation } from '@/hooks/useTranslation';
import Image from 'next/image';

interface MobileFooterProps {
  dictionary: Dictionary;
  iosConfig: AppPlatform;
  androidConfig: AppPlatform;
  locale?: string;
  platformConfig: AppPlatform;
}

/**
 * 移动端 Footer 组件
 * 简洁现代的设计，采用规范化网格系统，低饱和度配色，注重留白与层次感
 */
export default function MobileFooter({ dictionary, iosConfig, androidConfig, locale, platformConfig }: MobileFooterProps) {
  const { t } = useTranslation({ dictionary });

  // 获取翻译文本，提供默认值
  const siteName = t('footer.siteName') !== 'footer.siteName' ? t('footer.siteName') : 'NovelMax';
  const downloadApp = t('footer.downloadApp') !== 'footer.downloadApp' ? t('footer.downloadApp') : 'Download App';
  const downloadIOS = t('footer.downloadIOS') !== 'footer.downloadIOS' ? t('footer.downloadIOS') : 'Download for iOS';
  const downloadAndroid = t('footer.downloadAndroid') !== 'footer.downloadAndroid' ? t('footer.downloadAndroid') : 'Download for Android';
  const aboutUs = t('footer.aboutUs') !== 'footer.aboutUs' ? t('footer.aboutUs') : 'About Us';
  const privacyPolicy = t('footer.privacyPolicy') !== 'footer.privacyPolicy' ? t('footer.privacyPolicy') : 'Privacy Policy';
  const termsOfService = t('footer.termsOfService') !== 'footer.termsOfService' ? t('footer.termsOfService') : 'Terms of Service';
  const contactUs = t('footer.contactUs') !== 'footer.contactUs' ? t('footer.contactUs') : 'Contact Us';
  const copyrightText = t('footer.copyright') !== 'footer.copyright' ? t('footer.copyright') : `© ${new Date().getFullYear()} ${platformConfig.appName}. All rights reserved.`;
  const copyright = copyrightText
    .replace('{{year}}', new Date().getFullYear().toString())
    .replace('{{appName}}', platformConfig.appName);
  const appDescription = t('footer.appDescription') !== 'footer.appDescription' ? t('footer.appDescription') : 'Read thousands of novels anytime, anywhere.';

  return (
    <footer className="bg-white border-t border-slate-100" role="contentinfo" aria-label="Site footer">
      <div className="max-w-screen-xl mx-auto px-[1.6rem] py-[2.4rem]">
        {/* 品牌信息区块 */}
        <div className="mb-[2rem]">
          <div className="flex items-center gap-[0.6rem] mb-[0.8rem]">
            {/* Logo - 更精致的渐变设计 */}
            <div className="w-[2.2rem] h-[2.2rem] rounded-[1.2rem] shadow-sm">
            <Image
                  src={'/logo.webp'}
                  alt="logo"
                  width={40}
                  height={40}
                  className="w-full h-full"
                />
            </div>
            <h2 className="text-[2rem] font-semibold text-slate-900 tracking-tight">{ platformConfig.appName}</h2>
          </div>
          <p className="text-[1.4rem] text-slate-600 leading-relaxed max-w-md">
            {appDescription}
          </p>
        </div>

        {/* 应用下载区块 - 规范化网格布局 */}
        <div className="mb-[2rem]">
          <h3 className="text-[1.2rem] font-medium text-slate-500 uppercase tracking-wider mb-[0.8rem]">
            {downloadApp}
          </h3>
          <div className="grid grid-cols-2 gap-[0.6rem]">
            <a
              href={iosConfig.storeUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center gap-[0.5rem] px-[1.6rem] py-[0.7rem] bg-slate-900 text-white rounded-[1.2rem] hover:bg-slate-800 transition-all duration-200 active:scale-[0.98] shadow-sm"
              aria-label={downloadIOS}
            >
              <svg className="w-[1.6rem] h-[1.6rem] flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
              </svg>
              <span className="text-[1.4rem] font-medium">App Store</span>
            </a>
            <a
              href={androidConfig.storeUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center gap-[0.5rem] px-[1.6rem] py-[0.7rem] bg-slate-900 text-white rounded-[1.2rem] hover:bg-slate-800 transition-all duration-200 active:scale-[0.98] shadow-sm"
              aria-label={downloadAndroid}
            >
              <svg className="w-[1.6rem] h-[1.6rem] flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.5,12.92 20.16,13.19L14.54,17.53L12.74,15.73L16.81,12L12.74,8.27L14.54,6.47L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
              </svg>
              <span className="text-[1.4rem] font-medium">Google Play</span>
            </a>
          </div>
        </div>

        {/* 导航链接区块 - 规范化网格布局 */}
        <div className="mb-[2rem]">
          <div className="grid grid-cols-2 gap-[1.2rem]">
            {/* 网站信息 */}
            <nav aria-label="Footer navigation">
              <h3 className="text-[1.2rem] font-medium text-slate-500 uppercase tracking-wider mb-[0.8rem]">
                {aboutUs}
              </h3>
              <ul className="space-y-[0.6rem]">
                <li>
                  <a
                    href={`/${locale}/about`}
                    className="block text-[1.4rem] text-slate-700 hover:text-slate-900 transition-colors duration-150"
                  >
                    {aboutUs}
                  </a>
                </li>
                <li>
                  <a
                    href={`/${locale}/contact`}
                    className="block text-[1.4rem] text-slate-700 hover:text-slate-900 transition-colors duration-150"
                  >
                    {contactUs}
                  </a>
                </li>
              </ul>
            </nav>

            {/* 法律信息 */}
            <nav aria-label="Legal navigation">
              <h3 className="text-[1.2rem] font-medium text-slate-500 uppercase tracking-wider mb-[0.8rem]">
                {privacyPolicy}
              </h3>
              <ul className="space-y-[0.6rem]">
                <li>
                  <a
                    href={`/${locale}/privacy`}
                    className="block text-[1.4rem] text-slate-700 hover:text-slate-900 transition-colors duration-150"
                  >
                    {privacyPolicy}
                  </a>
                </li>
                <li>
                  <a
                    href={`/${locale}/terms`}
                    className="block text-[1.4rem] text-slate-700 hover:text-slate-900 transition-colors duration-150"
                  >
                    {termsOfService}
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        {/* 版权信息 - 清晰的视觉分离 */}
        <div className="pt-[1.6rem] border-t border-slate-100">
          <p className="text-[1.2rem] text-slate-500 text-center leading-relaxed">
            {copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}


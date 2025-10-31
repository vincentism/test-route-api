'use client';

import { Dictionary } from '@/lib/dictionaries';
import { AppPlatform } from '@/types/api';
import { useTranslation } from '@/hooks/useTranslation';

interface DesktopFooterProps {
  dictionary: Dictionary;
  iosConfig: AppPlatform;
  androidConfig: AppPlatform;
  locale?: string;
}

/**
 * PC 端 Footer 组件
 * 横向布局，包含应用下载、网站信息、法律链接等
 */
export default function DesktopFooter({ dictionary, iosConfig, androidConfig, locale }: DesktopFooterProps) {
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
  const copyrightText = t('footer.copyright') !== 'footer.copyright' ? t('footer.copyright') : `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`;
  const copyright = copyrightText.replace('{{year}}', new Date().getFullYear().toString());
  const appDescription = t('footer.appDescription') !== 'footer.appDescription' ? t('footer.appDescription') : 'Read thousands of novels anytime, anywhere.';

  return (
    <footer className="bg-gray-50 border-t border-gray-200" role="contentinfo" aria-label="Site footer">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* 左侧：网站 Logo 和描述 */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-3 mb-4">
              {/* Logo */}
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] flex items-center justify-center">
                <span className="text-white font-bold text-lg">N</span>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">{siteName}</h2>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              {appDescription}
            </p>
            {/* 应用下载按钮 */}
            <div className="flex flex-col gap-3">
              <div className="text-xs font-medium text-gray-700 mb-2">{downloadApp}</div>
              <div className="flex gap-3">
                <a
                  href={iosConfig.storeUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors duration-200 text-sm font-medium"
                  aria-label={downloadIOS}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                  </svg>
                  <span>App Store</span>
                </a>
                <a
                  href={androidConfig.storeUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors duration-200 text-sm font-medium"
                  aria-label={downloadAndroid}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.5,12.92 20.16,13.19L14.54,17.53L12.74,15.73L16.81,12L12.74,8.27L14.54,6.47L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                  </svg>
                  <span>Google Play</span>
                </a>
              </div>
            </div>
          </div>

          {/* 中间：网站链接导航 */}
          <div className="md:col-span-4">
            <nav aria-label="Footer navigation">
              <ul className="space-y-3">
                <li>
                  <a
                    href={`/${locale}/about`}
                    className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
                  >
                    {aboutUs}
                  </a>
                </li>
                <li>
                  <a
                    href={`/${locale}/contact`}
                    className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
                  >
                    {contactUs}
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          {/* 右侧：法律信息 */}
          <div className="md:col-span-4">
            <nav aria-label="Legal navigation">
              <ul className="space-y-3 mb-6">
                <li>
                  <a
                    href={`/${locale}/privacy`}
                    className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
                  >
                    {privacyPolicy}
                  </a>
                </li>
                <li>
                  <a
                    href={`/${locale}/terms`}
                    className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
                  >
                    {termsOfService}
                  </a>
                </li>
              </ul>
            </nav>
            {/* 版权信息 */}
            <p className="text-xs text-gray-500 leading-relaxed">
              {copyright}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}


import HomePage from '@/components/home/HomePage';
import BaseLayout from '@/components/layout/BaseLayout';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { apiClient } from '@/lib/api-client';
import { getDictionary } from '@/lib/dictionaries';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { Locale, detectUserLocale, getDefaultLocale, getSupportedLocales } from '@/lib/i18n';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';
import { getPlatformConfig, SeoPageType } from '@/lib/app-config';
import { headers } from 'next/headers';
import type { Metadata } from 'next';

// ISG revalidate time: 1 hour
export const revalidate = 3600;

/**
 * 首页 `/` 的语言选择逻辑：
 * - 优先根据浏览器的 `accept-language` 检测；
 * - 检测失败则回退到默认语言。
 */
async function resolveRootLocale(): Promise<Locale> {
  const headersList = await headers();
  const acceptLanguage = headersList.get('accept-language');
  const detected = detectUserLocale(acceptLanguage);
  const supported = getSupportedLocales();

  // 兜底保护：如果检测结果不在支持列表中，就用默认语言
  if (!supported.includes(detected as Locale)) {
    return getDefaultLocale() as Locale;
  }

  return detected as Locale;
}

// 为根路径生成 SEO 元数据
export async function generateMetadata(): Promise<Metadata> {
  const locale = await resolveRootLocale();
  const baseMetadata = await generateSEOMetadata({
    params: { locale },
    pageType: SeoPageType.HOME,
  });

  const supportedLocales = getSupportedLocales();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || '';

  const languages: Record<string, string> = {};
  supportedLocales.forEach((lang) => {
    languages[lang] = `${baseUrl}/${lang}`;
  });

  return {
    ...baseMetadata,
    alternates: {
      // 根路径的 canonical 指向 `/`
      canonical: `${baseUrl}/`,
      languages,
    },
  };
}

// 根路径首页实现：和 `/[locale]/page.tsx` 逻辑基本一致，只是 locale 来源不同
export default async function RootPage() {
  const locale = await resolveRootLocale();

  // 获取设备信息
  const headersList = await headers();
  const deviceInfo = getDeviceFromHeaders(headersList);
  const platformConfig = getPlatformConfig(deviceInfo);

  // 并发获取配置数据、主页数据和翻译字典
  const [configResponse, homeListResponse, dictionary] = await Promise.all([
    apiClient.getConfig(),
    apiClient.getHomeList(),
    getDictionary(locale),
  ]);

  const config = configResponse.data;
  const homeList = homeListResponse.data;
  const firstHomeId = homeListResponse.data[0] && homeListResponse.data[0].id;

  if (!firstHomeId) {
    // 和 `/[locale]/page.tsx` 保持行为一致：没有首页数据则 404
    // 这里直接复用 next/navigation 的 notFound
    const { notFound } = await import('next/navigation');
    return notFound();
  }

  const homeDetailResponse = await apiClient.getHomeDetail(firstHomeId);
  const homeData = homeDetailResponse.data;

  return (
    <BaseLayout deviceType={deviceInfo.type} dictionary={dictionary} platformConfig={platformConfig}>
      <Header
        deviceType={deviceInfo.type}
        locale={locale}
        config={config}
        homeList={homeList}
        platformConfig={platformConfig}
        dictionary={dictionary}
      />
      <HomePage
        deviceType={deviceInfo.type}
        config={config}
        homeData={homeData}
        locale={locale}
        homeList={homeList}
        dictionary={dictionary}
      />
      <Footer
        deviceType={deviceInfo.type}
        dictionary={dictionary}
        locale={locale}
        platformConfig={platformConfig}
      />
    </BaseLayout>
  );
}

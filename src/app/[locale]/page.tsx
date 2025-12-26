import HomePage from '@/components/home/HomePage';
import BaseLayout from '@/components/layout/BaseLayout';
import Header from '@/components/layout/Header';
import { apiClient } from '@/lib/api-client';
import { getDictionary } from '@/lib/dictionaries';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { Locale, getSupportedLocales } from '@/lib/i18n';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getPlatformConfig, SeoPageType } from '@/lib/app-config';
import Footer from '@/components/layout/Footer';

interface HomePageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

// ISG revalidate time: 1 hour
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// 生成页面元数据
export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
    const { locale } = await params;
    const baseMetadata = await generateSEOMetadata({ params: { locale }, pageType: SeoPageType.HOME});
    
    // 获取所有支持的语言
    const supportedLocales = getSupportedLocales();
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || '';
    
    // 为首页添加 hreflang 标签（多语言支持）
    const languages: Record<string, string> = {};
    supportedLocales.forEach((lang) => {
      languages[lang] = `${baseUrl}/${lang}`;
    });
    
    return {
      ...baseMetadata,
      alternates: {
        canonical: `${baseUrl}/${locale}`,
        languages: languages,
      },
    };
}


export default async function Home({ params }: HomePageProps) {
  const { locale } = await params;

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
    return notFound();
  }
  const homeDetailResponse = await apiClient.getHomeDetail(firstHomeId);
  const homeData = homeDetailResponse.data;


  return (
    <BaseLayout deviceType={deviceInfo.type} dictionary={dictionary} platformConfig={platformConfig}>
      <Header deviceType={deviceInfo.type} locale={locale} config={config} homeList={homeList} platformConfig={platformConfig} dictionary={dictionary} />
      <HomePage deviceType={deviceInfo.type} config={config} homeData={homeData} locale={locale} homeList={homeList} dictionary={dictionary} />
      <Footer 
          deviceType={deviceInfo.type} 
          dictionary={dictionary} 
          locale={locale}
          platformConfig={platformConfig}
        />
    </BaseLayout>
  );
}

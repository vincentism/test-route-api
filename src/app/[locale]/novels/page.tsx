import BaseLayout from '@/components/layout/BaseLayout';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import NovelsListPage from '@/components/novels/NovelsListPage';
import { apiClient } from '@/lib/api-client';
import { getDictionary } from '@/lib/dictionaries';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { Locale, getSupportedLocales } from '@/lib/i18n';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getPlatformConfig, SeoPageType } from '@/lib/app-config';
import { NovelItem } from '@/types/api';

interface NovelsPageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

// ISG revalidate time: 1 hour
export const revalidate = 3600 * 24;

// 生成页面元数据
export async function generateMetadata({ params }: NovelsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const baseMetadata = await generateSEOMetadata({ 
    params: { locale }, 
    pageType: SeoPageType.HOME 
  });
  
  const supportedLocales = getSupportedLocales();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || '';
  
  const languages: Record<string, string> = {};
  supportedLocales.forEach((lang) => {
    languages[lang] = `${baseUrl}/${lang}/novels`;
  });
  
  return {
    ...baseMetadata,
    title: `All Novels - ${baseMetadata.title}`,
    description: 'Browse all available novels in our collection. Complete list of stories organized for easy discovery.',
    alternates: {
      canonical: `${baseUrl}/${locale}/novels`,
      languages: languages,
    },
  };
}

export default async function NovelsPage({ params }: NovelsPageProps) {
  const { locale } = await params;

  // 获取设备信息
  const headersList = await headers();
  const deviceInfo = getDeviceFromHeaders(headersList);
  const platformConfig = getPlatformConfig(deviceInfo);

  // 并发获取配置数据、主页列表和翻译字典
  const [configResponse, homeListResponse, dictionary] = await Promise.all([
    apiClient.getConfig(),
    apiClient.getHomeList(locale),
    getDictionary(locale),
  ]);

  const config = configResponse.data;
  const homeList = homeListResponse.data;

  // 获取所有分类的详情，提取所有小说
  const allNovels: NovelItem[] = [];
  const seenNovelIds = new Set<string>();

  // 并发获取所有分类的详情
  const homeDetailPromises = homeList.map(home => 
    apiClient.getHomeDetail(home.id, locale)
  );

  const homeDetails = await Promise.all(homeDetailPromises);

  // 提取所有小说，去重
  homeDetails.forEach(homeDetail => {
    if (homeDetail.data?.columnList) {
      homeDetail.data.columnList.forEach(column => {
        if (column.novelList) {
          column.novelList.forEach(novel => {
            if (!seenNovelIds.has(novel.id)) {
              seenNovelIds.add(novel.id);
              allNovels.push(novel);
            }
          });
        }
      });
    }
  });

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
      <NovelsListPage 
        novels={allNovels}
        locale={locale}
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

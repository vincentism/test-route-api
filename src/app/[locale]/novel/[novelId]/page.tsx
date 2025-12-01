import BaseLayout from '@/components/layout/BaseLayout';
import Header from '@/components/layout/Header';
import NovelDetailPage from '@/components/novel/NovelDetailPage';
import { apiClient } from '@/lib/api-client';
import { getPlatformConfig, SeoPageType } from '@/lib/app-config';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { getDictionary } from '@/lib/dictionaries';
import { Locale } from '@/lib/i18n';
import { headers } from 'next/headers';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import Footer from '@/components/layout/Footer';
import { extractIdFromCompositeParam, formatRoutePath, safeDecodeURIComponent } from '@/lib/util';
import { permanentRedirect } from 'next/navigation';
interface NovelPageProps {
  params: {
    locale: Locale;
    novelId: string;
  };
  searchParams?: { [key: string]: string | string[] | undefined };
}

// 强制动态渲染，缓存由CDN控制
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// 生成页面元数据
export async function generateMetadata(defaultParams: any): Promise<Metadata> {
  return await generateSEOMetadata({ params: defaultParams.params, pageType: SeoPageType.NOVEL_DETAIL });
}

export default async function Novel({ params }: NovelPageProps) {
  const { locale, novelId } = await params;
  const headersList = await headers();

  // 1. 确定缓存策略
  // const searchParamsObj = searchParams ? new URLSearchParams(Object.entries(searchParams).map(([k, v]) => [k, String(v)])) : undefined;
  // const cacheStrategy = await getCacheStrategyForRequest(headersList, searchParamsObj);
  // logCacheStrategy(cacheStrategy, `/novel/${novelId}`);

  // 2. 获取设备信息
  const deviceInfo = getDeviceFromHeaders(headersList);
  const platformConfig = getPlatformConfig(deviceInfo);

  // 3. 获取数据
  const id = extractIdFromCompositeParam(novelId);

  const [novelRes, chapterRes, configResponse, homeListResponse, dictionary] = await Promise.all([
    apiClient.getNovelDetail(id),
    apiClient.getNovelChapterList(id),
    apiClient.getConfig(),
    apiClient.getHomeList(),
    getDictionary(locale),
  ]);

  const novelData = novelRes?.data || {};
  const chapterListData = chapterRes.data?.list || [];
  const cId = chapterListData && chapterListData[0]?.id;
  const chapterDetail = cId ? await apiClient.getNovelChapterDetail(id, cId) : { data: {} };

  const homeList = homeListResponse.data;
  const config = configResponse.data;

  // 4. 检查 URL 是否符合标准化格式，不符合则 301 永久重定向
  // 先解码 novelId，防止浏览器自动编码导致比较失败
  const decodedNovelId = safeDecodeURIComponent(novelId);
  const canonicalPath = formatRoutePath(novelData.title, novelData.id, SeoPageType.NOVEL_DETAIL);

  // 如果当前 URL 参数与标准化路径不一致，进行 301 永久重定向
  if (decodedNovelId !== canonicalPath) {
    permanentRedirect(`/${locale}/novel/${canonicalPath}`);
  }

  // 注意：Next.js App Router 中，页面组件无法直接设置响应头
  // 需要在 middleware.ts 或使用 Route Handler 来设置 Cache-Control
  // 这里我们只是确定策略，实际应用在 middleware 中

  return (
    <BaseLayout deviceType={deviceInfo.type} locale={locale} platformConfig={platformConfig} dictionary={dictionary}>
      <Header deviceType={deviceInfo.type} locale={locale} config={config} homeList={homeList} platformConfig={platformConfig} novelData={novelData} dictionary={dictionary} />
      <NovelDetailPage
        deviceType={deviceInfo.type}
        novel={novelData}
        chapters={chapterListData}
        locale={locale}
        novelId={novelId}
        firstChapter={chapterDetail.data}
        platformConfig={platformConfig}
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

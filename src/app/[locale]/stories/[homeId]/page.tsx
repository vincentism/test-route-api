import HomePage from '@/components/home/HomePage';
import BaseLayout from '@/components/layout/BaseLayout';
import Header from '@/components/layout/Header';
import { apiClient } from '@/lib/api-client';
import { getDictionary } from '@/lib/dictionaries';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { Locale } from '@/lib/i18n';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getPlatformConfig, SeoPageType } from '@/lib/app-config';
import Footer from '@/components/layout/Footer';
import { formatRoutePath, safeDecodeURIComponent } from '@/lib/util';
import { permanentRedirect } from 'next/navigation';

interface StoryPageProps {
    params: {
        locale: Locale;
        homeId: string;
    };
}

// ISG revalidate time: 1 hour
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// 生成页面元数据
export async function generateMetadata(defaultParams: any): Promise<Metadata> {
    return await generateSEOMetadata({ params: defaultParams.params, pageType: SeoPageType.HOME_COLUMN });
}


export default async function Story({ params }: StoryPageProps) {
    const { locale, homeId } = await params;

    // 获取设备信息
    const headersList = await headers();
    const deviceInfo = getDeviceFromHeaders(headersList);
    const platformConfig = getPlatformConfig(deviceInfo);

    // 并发获取配置数据和主页数据
    // locale会自动从middleware设置的header中读取，无需显式传递
    const [configResponse, homeListResponse, dictionary] = await Promise.all([
        apiClient.getConfig(),
        apiClient.getHomeList(),
        getDictionary(locale),
    ]);

    const config = configResponse.data;
    const homeList = homeListResponse.data;
    const arr = homeId.split('_');
    const firstHomeId = arr[arr.length-1];

    const homeDetailResponse = await apiClient.getHomeDetail(firstHomeId);
    const homeData = homeDetailResponse.data;

    // 检查 URL 是否符合标准化格式，不符合则 301 永久重定向
    // 从 homeList 中找到对应的 home 项来获取 title 和 id
    const currentHome = homeList?.find(item => item.id === firstHomeId);
        // 先解码 homeId，防止浏览器自动编码导致比较失败
        const decodedHomeId = safeDecodeURIComponent(homeId);
        const canonicalPath = formatRoutePath(currentHome?.title ||'', currentHome?.id || '', SeoPageType.HOME_COLUMN);
        
        // 如果当前 URL 参数与标准化路径不一致，进行 301 永久重定向
        if (decodedHomeId !== canonicalPath) {
            permanentRedirect(`/${locale}/stories/${canonicalPath}`);
        }

    return (
        <BaseLayout deviceType={deviceInfo.type} dictionary={dictionary}>
            <Header deviceType={deviceInfo.type} locale={locale} homeId={homeId} homeData={homeData} homeList={homeList} config={config} platformConfig={platformConfig} dictionary={dictionary} />
            <HomePage deviceType={deviceInfo.type} config={config} homeData={homeData} locale={locale} homeList={homeList} homeId={homeId} dictionary={dictionary} />
            <Footer
                deviceType={deviceInfo.type}
                dictionary={dictionary}
                locale={locale}
                platformConfig={platformConfig}
            />
        </BaseLayout>
    );
}

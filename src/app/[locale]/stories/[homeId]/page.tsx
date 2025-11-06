import HomePage from '@/components/home/HomePage';
import BaseLayout from '@/components/layout/BaseLayout';
import Header from '@/components/layout/Header';
import { apiClient } from '@/lib/api-client';
import { getDictionary } from '@/lib/dictionaries';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { Locale } from '@/lib/i18n';
import { generateMetadata as generateSEOMetadata, SeoPageType } from '@/lib/seo';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getPlatformConfig } from '@/lib/app-config';
import Footer from '@/components/layout/Footer';

interface StoryPageProps {
    params: {
        locale: Locale;
        homeId: string;
    };
}

// ISG revalidate time: 1 hour
export const revalidate = 3600;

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
    console.log(homeList);
    const firstHomeId = homeId.split('_')[1];
    const homeDetailResponse = await apiClient.getHomeDetail(firstHomeId);
    const homeData = homeDetailResponse.data;
    console.log(homeData);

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

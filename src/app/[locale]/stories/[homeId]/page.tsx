import HomePage from '@/components/home/HomePage';
import BaseLayout from '@/components/layout/BaseLayout';
import Header from '@/components/layout/Header';
import { apiClient } from '@/lib/api-client';
import { configService } from '@/lib/config-service';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { Locale } from '@/lib/i18n';
import { getRevalidateTime } from '@/lib/isg-config';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';
import { ConfigData } from '@/types/api';
import { Metadata } from 'next';
import { headers } from 'next/headers';

interface StoryPageProps {
    params: {
        locale: Locale;
        homeId: string;
    };
}

// This function runs on the server for each request
async function getConfigData(): Promise<ConfigData | null> {
    try {
        const config = await configService.getConfig();
        return config;
    } catch (error) {
        console.error('Failed to fetch config:', error);
        return null;
    }
}

export const revalidate = getRevalidateTime('home');

// 生成页面元数据
export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
    const { locale } = await params;

    return generateSEOMetadata({
        title: 'NovelMax - Download the book for free',
        description: 'Discover and download thousands of free novels in multiple languages. Read your favorite books anytime, anywhere.',
        keywords: ['novels', 'books', 'free download', 'reading', 'ebooks'],
        image: '/images/og-image.jpg',
    }, locale, '');
}



export default async function Story({ params }: StoryPageProps) {
    const { locale, homeId } = await params;

    // 获取设备信息
    const headersList = await headers();
    const deviceInfo = getDeviceFromHeaders(headersList);

    // 并发获取配置数据和主页数据
    const [config, homeListResponse] = await Promise.all([
        getConfigData(),
        apiClient.getHomeList(),
    ]);

    const homeList = homeListResponse.data;
    console.log(homeList);
    const firstHomeId = homeId.split('_')[1];
    const homeDetailResponse = await apiClient.getHomeDetail(firstHomeId);
    const homeData = homeDetailResponse.data;
    console.log(homeData);

    return (
        <BaseLayout deviceType={deviceInfo.type}>
            <Header deviceType={deviceInfo.type} locale={locale} homeId={homeId} homeData={homeData} homeList={homeList} config={config} />
            <HomePage deviceType={deviceInfo.type} config={config} homeData={homeData} locale={locale} homeList={homeList} homeId={homeId} />
        </BaseLayout>
    );
}

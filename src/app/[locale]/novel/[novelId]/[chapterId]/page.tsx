import ChapterReaderPage from "@/components/chapter/ChapterReaderPage";
import NavigationBar from "@/components/common/NavigationBar";
import BaseLayout from "@/components/layout/BaseLayout";
import Header from "@/components/layout/Header";
import { apiClient } from "@/lib/api-client";
import { getPlatformConfig, SeoPageType } from "@/lib/app-config";
import { getDeviceFromHeaders } from "@/lib/device-detection";
import { getDictionary } from "@/lib/dictionaries";
import { Locale } from "@/lib/i18n";
import { cookies, headers } from 'next/headers';
import { parseReaderSettingsCookie, READER_SETTINGS_COOKIE } from '@/lib/reader-settings';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';
import { Metadata } from "next";
import { extractIdFromCompositeParam, formatRoutePath, safeDecodeURIComponent, replaceChapterTitle } from '@/lib/util';
import { permanentRedirect } from 'next/navigation';

// ISG revalidate time: 2 hours
export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface NovelChapterPageProps {
    params: {
        locale: Locale;
        novelId: string;
        chapterId: string;
    };
}
export async function generateMetadata(defaultParams: any): Promise<Metadata> {
    return await generateSEOMetadata({ params: defaultParams.params, pageType: SeoPageType.CHAPTER_DETAIL });
}

export default async function NovelChapter({ params }: NovelChapterPageProps) {
    const { locale, novelId, chapterId } = await params;
    const nId = extractIdFromCompositeParam(novelId);
    const cId = extractIdFromCompositeParam(chapterId);

    const cookieStore = await cookies();
    const readerSettingsCookie = cookieStore.get(READER_SETTINGS_COOKIE)?.value;
    const initialReaderSettings = parseReaderSettingsCookie(readerSettingsCookie);

    // locale会自动从middleware设置的header中读取，无需显式传递
    const [novelRes, chapterRes, chapterListRes, configResponse, homeListResponse, dictionary] = await Promise.all([
        apiClient.getNovelDetail(nId),
        apiClient.getNovelChapterDetail(nId, cId),
        apiClient.getNovelChapterList(nId),
        apiClient.getConfig(),
        apiClient.getHomeList(),
        getDictionary(locale),
    ]);

    const novelData = novelRes.data;
    const chapterData = chapterRes.data;
    const headersList = await headers();
    const deviceInfo = getDeviceFromHeaders(headersList);
    const platformConfig = getPlatformConfig(deviceInfo);
    const chapterList = chapterListRes.data;

    const config = configResponse.data;
    const homeList = homeListResponse.data;

    // 检查 URL 是否符合标准化格式，不符合则 301 永久重定向
    // 先解码参数，防止浏览器自动编码导致比较失败
    const decodedNovelId = safeDecodeURIComponent(novelId);
    const decodedChapterId = safeDecodeURIComponent(chapterId);

    // 生成标准化路径
    const canonicalNovelPath = formatRoutePath(novelData.title, novelData.id, SeoPageType.NOVEL_DETAIL);
    const chapterTitle = replaceChapterTitle(chapterData, locale);
    const canonicalChapterPath = formatRoutePath(chapterTitle, chapterData.id, SeoPageType.CHAPTER_DETAIL);

    // 如果任一参数与标准化路径不一致，进行 301 永久重定向
    if (decodedNovelId !== canonicalNovelPath || decodedChapterId !== canonicalChapterPath) {
        permanentRedirect(`/${locale}/novel/${canonicalNovelPath}/${canonicalChapterPath}`);
    }

    return (
        <BaseLayout deviceType={deviceInfo.type} locale={locale} platformConfig={platformConfig} dictionary={dictionary}>
            <Header deviceType={deviceInfo.type} locale={locale} config={config} homeList={homeList} platformConfig={platformConfig} novelData={novelData} dictionary={dictionary} />
            {deviceInfo.type === 'mobile' ? <NavigationBar className="reader-surface" locale={locale} novelId={novelId} novelTitle={novelData.title} title={chapterData.title}></NavigationBar> : null}
            <ChapterReaderPage
                novel={novelData}
                chapter={chapterData}
                locale={locale}
                novelId={novelId}
                chapterId={chapterId}
                deviceType={deviceInfo.type}
                chapterList={chapterList}
                platformConfig={platformConfig}
                dictionary={dictionary}
                initialReaderSettings={initialReaderSettings}
            />
        </BaseLayout>
    );

}


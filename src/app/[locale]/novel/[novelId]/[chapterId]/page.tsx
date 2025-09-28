import ChapterReaderPage from "@/components/chapter/ChapterReaderPage";
import NavigationBar from "@/components/common/NavigationBar";
import BaseLayout from "@/components/layout/BaseLayout";
import Header from "@/components/layout/Header";
import { apiClient } from "@/lib/api-client";
import { getDeviceFromHeaders } from "@/lib/device-detection";
import { Locale } from "@/lib/i18n";
import { getRevalidateTime } from "@/lib/isg-config";
import { headers } from "next/headers";

export const revalidate = getRevalidateTime('novel');
interface NovelChapterPageProps {
    params: {
        locale: Locale;
        novelId: string;
        chapterId: string;
    };
}

export default async function NovelChapter({ params }: NovelChapterPageProps) {
    const { locale, novelId, chapterId } = await params;
    const nId = novelId.split('_')[1];
    const cId = chapterId.split('_')[1];

    try {
        const [novelRes, chapterRes, ChapterListRes] = await Promise.all([
            apiClient.getNovelDetail(nId),
            apiClient.getNovelChapterDetail(nId, cId),
            apiClient.getNovelChapterList(nId)
        ]);

        const novelData = novelRes.data;
        const chapterData = chapterRes.data;
        const headersList = await headers();
        const deviceInfo = getDeviceFromHeaders(headersList);
        const chapterList = ChapterListRes.data;
        console.log('chapterData', chapterData)


        return (
            <BaseLayout deviceType={deviceInfo.type}>
                <Header deviceType={deviceInfo.type} locale={locale} />
                <NavigationBar locale={locale} novelId={novelId} novelTitle={novelData.title} title={chapterData.title}></NavigationBar>
                <ChapterReaderPage
                    novel={novelData}
                    chapter={chapterData}
                    locale={locale}
                    novelId={novelId}
                    chapterId={chapterId}
                    deviceType={deviceInfo.type}
                    chapterList={chapterList}
                />
            </BaseLayout>
        );
    } catch (error) {
        console.error('Error loading chapter:', error);
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">章节加载失败</h1>
                    <p className="text-gray-600">请稍后重试或返回上一页</p>
                </div>
            </div>
        );
    }
}


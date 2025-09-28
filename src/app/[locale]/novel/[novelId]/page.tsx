import BaseLayout from '@/components/layout/BaseLayout';
import Header from '@/components/layout/Header';
import NovelDetailPage from '@/components/novel/NovelDetailPage';
import { apiClient } from '@/lib/api-client';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { Locale } from '@/lib/i18n';
import { getRevalidateTime } from '@/lib/isg-config';
import { headers } from 'next/headers';

interface NovelPageProps {
  params: {
    locale: Locale;
    novelId: string;
  };
}

export const revalidate = getRevalidateTime('novel');

export default async function Novel({ params }: NovelPageProps) {
  const { locale, novelId } = await params;

  const arrParams = novelId.split('_');

  const id = arrParams[arrParams.length - 1]
  const [novelRes, chapterRes] = await Promise.all([await apiClient.getNovelDetail(id), await apiClient.getNovelChapterList(id)]);

  console.log(chapterRes)
  const novelData = novelRes.data;
  const chapterListData = chapterRes.data.list;

  const cId = chapterListData && chapterListData[0]?.id;

  const chapterDetail = await apiClient.getNovelChapterDetail(id, cId)


  // 获取设备信息
  const headersList = await headers();
  const deviceInfo = getDeviceFromHeaders(headersList);

  return (
    <BaseLayout deviceType={deviceInfo.type}>
      <Header deviceType={deviceInfo.type} locale={locale} />
      <NovelDetailPage deviceType={deviceInfo.type} novel={novelData} chapters={chapterListData} locale={locale} novelId={novelId} firstChapter={chapterDetail.data} />
    </BaseLayout>
  );
}

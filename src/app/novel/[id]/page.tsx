import { detectUserLocale } from '@/lib/i18n';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

interface NovelPageProps {
  params: {
    id: string;
  };
}

// 根小说页面重定向到默认语言
export default async function RootNovelPage({ params }: NovelPageProps) {
  const headersList = await headers();
  const locale = detectUserLocale(headersList.get('accept-language'));
  
  // 重定向到对应语言的小说页面
  redirect(`/${locale}/novel/${params.id}`);
}

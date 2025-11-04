'use client';
import DropdownMenu from '@/components/common/DropdownMenu';
import { useTranslation } from '@/hooks/useTranslation';
import { AppPlatform, ConfigData, HomeData, HomeListItem, NovelItem } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import Image from 'next/image';
import Link from 'next/link';
import { triggerAppDownloadExpand } from '@/lib/util';

interface DesktopHeaderProps {
    config?: ConfigData | null;
    homeData?: HomeData | null;
    locale: string;
    homeList?: HomeListItem[];
    platformConfig: AppPlatform;
    novelData?: NovelItem;
    dictionary?: Dictionary;
}

export default function DesktopHeader({ locale, homeList, platformConfig, dictionary }: DesktopHeaderProps) {
    const { t } = useTranslation({ dictionary });
    // 使用小说的 code 作为 sourceCode，当前的 locale 作为 lang
    const handleDownload = () => {
        triggerAppDownloadExpand();
    };
    // 准备语言下拉菜单数据 (注释掉以备将来使用)
    // const languageItems = config?.langList?.map((lang: LangList) => ({
    //     id: lang.lang,
    //     label: lang.name,
    //     value: lang.lang,
    //     url: `/${lang.lang}`
    // })) || [];

    // 准备分类下拉菜单数据
    const categoryItems = homeList?.map((item: HomeListItem) => ({
        id: item.id,
        label: item.title,
        value: item.id,
        url: `/${locale}/stories/${item.title.replaceAll(' ', '-')}_${item.id}`
    })) || [];

    return (
        <header className="bg-white shadow-sm fixed top-0 left-0 w-full z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
                        <Image
                            src={`/${platformConfig.logo}`}
                            alt="logo"
                            width={32}
                            height={32}
                            className="w-8 h-8"
                        />
                        <h1 className="text-2xl font-bold text-gray-900">{platformConfig.appName}</h1>
                    </Link>

                    {/* Navigation */}
                    <nav className="flex items-center space-x-8">
                        {/* Stories Link */}
                        {/* <Link
                            href="/stories"
                            className="text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200"
                        >
                            {isLoading ? 'Stories' : t('header.stories')}
                        </Link> */}

                        {/* Categories Dropdown */}
                        {categoryItems.length > 0 && (
                            <DropdownMenu
                                trigger={
                                    <div className="flex items-center space-x-1 text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 cursor-pointer">
                                        <span>{t('header.categories')}</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                }
                                items={categoryItems}
                                position="right"
                            />
                        )}

                        {/* Language Dropdown */}
                        {/* {languageItems.length > 0 && (
                            <DropdownMenu
                                trigger={
                                    <div className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-colors duration-200 cursor-pointer">
                                        <Image
                                            src="/icons/lang.webp"
                                            alt="language"
                                            width={20}
                                            height={20}
                                            className="w-5 h-5"
                                        />
                                        <span className="font-medium">{isLoading ? 'Language' : t('header.language')}</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                }
                                items={languageItems}
                                position="right"
                            />
                        )} */}

                        {/* Download Button */}
                        <button
                            onClick={handleDownload}
                            className="px-4 py-2 bg-[var(--color-primary-hover)] text-white rounded-lg hover:bg-[var(--color-primary-dark)] transition-colors duration-200 font-medium cursor-pointer"
                        >
                            {t('site.download')}
                        </button>
                    </nav>
                </div>
            </div>
        </header>
    );
}

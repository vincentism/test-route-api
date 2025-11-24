'use client';

import { AppPlatform, ConfigData, HomeData, HomeListItem, NovelItem } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import MobileLanguageDrawer from './MobileLanguageModal';
import MobileUserDrawer from './MobileUserDrawer';
import { useAppDownload } from '@/hooks/useAppDownload';
import { useTranslation } from '@/hooks/useTranslation';
import { appConfig } from '@/lib/app-config';
import Icon from '@/components/common/Icon';

interface MobileHeaderProps {
    config?: ConfigData | null;
    homeData?: HomeData | null;
    homeList?: HomeListItem[];
    locale: string;
    homeId?: string;
    platformConfig: AppPlatform;
    novelData?: NovelItem;
    dictionary?: Dictionary;
}

/**
 * 移动端头部组件
 */
export default function MobileHeader({ config, locale, novelData, dictionary }: MobileHeaderProps) {
    // 使用小说的 code 作为 sourceCode，当前的 locale 作为 lang
    const { handleDownload } = useAppDownload({
        sourceCode: novelData?.code,
        lang: locale,
    });
    const [isLanguageDrawerOpen, setIsLanguageDrawerOpen] = useState(false);
    const [isUserDrawerOpen, setIsUserDrawerOpen] = useState(false);
    const { t } = useTranslation({ dictionary });
    

    return (
        <>
            <header className="shadow-sm sticky top-0 z-50">
                <div className='h-[5.6rem] bg-gradient-to-b from-[#3B1F1E] to-[#371F1F] px-[1.6rem] flex items-center justify-between'>
                    <div className='flex flex-1 h-full items-center'>
                        <Link href={`/${locale}`}>
                            <Image src="/logo.webp" alt="logo" width={192} height={192} className='w-[3.4rem] h-[3.4rem]' />
                        </Link>
                        <span className='w-[1.2rem] inline-block'></span>

                        <div className='flex flex-col leading-[1]'>
                            <h1 className='text-[1.5rem] font-bold text-white'>{appConfig.appName}</h1>
                            <span className='text-[1.3rem] text-white mt-[0.5rem] inline-block'>{t('site.tagline')}</span>
                        </div>

                    </div>
                    <button onClick={handleDownload} className='h-[3.2rem] leading-[3.2rem] px-[1.4rem] bg-[var(--color-primary-hover)] rounded-[1.6rem] hover:bg-[var(--color-primary-dark)] transition-colors'>
                        <span className='text-[1.4rem] font-bold text-white'>{t('site.download')}</span>
                    </button>
                </div>

                {/* <div className="px-[1.6rem] py-[0.3rem] bg-white">
                    <div className="flex justify-between items-center">
                        <div className='flex items-center'>
                            <Image src="/logo.webp" alt="logo" width={192} height={192} className='w-[2.8rem] h-[2.8rem]' />
                            <span className='text-[1.8rem] font-bold text-black ml-[0.8rem]'>{appConfig.appName}</span>
                        </div>
                        <div className="flex items-center space-x-[0.6rem]">
                            <button
                                onClick={() => setIsLanguageDrawerOpen(true)}
                                className="py-[0.4rem] hover:opacity-80 active:scale-95 transition-all duration-200"
                            >
                                <Image src="/icons/lang.webp" alt="lang" width={192} height={192} className='w-[3.6rem] h-[3.6rem]' />
                            </button>
                            
                            <button
                                onClick={() => setIsUserDrawerOpen(true)}
                                className="w-[3.6rem] h-[3.6rem] flex items-center justify-center hover:opacity-80 active:scale-95 transition-all duration-200 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full"
                            >
                                <Icon name="user" size={20} className="text-white" />
                            </button>
                        </div>
                    </div>
                </div> */}
            </header>

            {/* 语言选择抽屉 */}
            <MobileLanguageDrawer
                open={isLanguageDrawerOpen}
                onClose={() => setIsLanguageDrawerOpen(false)}
                currentLocale={locale}
                languageList={config?.langList || []}
            />

            {/* 用户菜单抽屉 */}
            {/* <MobileUserDrawer
                open={isUserDrawerOpen}
                onClose={() => setIsUserDrawerOpen(false)}
                locale={locale}
                dictionary={dictionary}
            /> */}
        </>
    );
}

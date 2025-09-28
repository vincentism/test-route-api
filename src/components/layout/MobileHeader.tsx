import { ConfigData, HomeData, HomeListItem } from '@/types/api';
import Image from 'next/image';
import Link from 'next/link';

interface MobileHeaderProps {
    config?: ConfigData | null;
    homeData?: HomeData | null;
    homeList?: HomeListItem[];
    locale: string;
    homeId?: string;
}

/**
 * 移动端头部组件
 */
export default function MobileHeader({ config, homeData, homeList, locale, homeId }: MobileHeaderProps) {
    return (
        <header className="bg-white shadow-sm sticky top-0 z-50">
            <div className='h-[5.6rem] bg-gradient-to-b from-[#3B1F1E] to-[#371F1F] px-[1.36rem] flex items-center justify-between'>
                <div className='flex flex-1 h-full items-center'>
                    <Link href="/">
                        <Image src="/icons/dl_logo.webp" alt="logo" width={192} height={192} className='w-[3.4rem] h-[3.4rem]' />
                    </Link>

                    <div className='flex flex-col leading-[1] ml-[1.2rem] '>
                        <h1 className='text-[1.5rem] font-bold text-white'>NovelMax</h1>
                        <span className='text-[1.3rem] text-white mt-[0.5rem] inline-block'>Download the book for free</span>
                    </div>
                </div>
                <div className='h-[3.2rem] leading-[3.2rem] px-[1.4rem] bg-[#FB2D57] rounded-[1.6rem]'>
                    <span className='text-[1.4rem] font-bold text-white'>Download</span>
                </div>
            </div>

            <div className="px-[1.6rem] py-[0.3rem]">
                <div className="flex justify-between items-center">
                    <div className='flex items-center'>
                        <Image src="/icons/dl_logo.webp" alt="logo" width={192} height={192} className='w-[2.8rem] h-[2.8rem]' />
                        <span className='text-[1.8rem] font-bold text-black ml-[0.8rem]'>NovelMax</span>
                    </div>
                    <div className="flex items-center space-x-[0.6rem]">
                        {/* <button className="p-[1rem]">
              <svg className="w-[1.8rem] h-[1.8rem]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <button className="p-[1rem]">
              <svg className="w-[1.8rem] h-[1.8rem]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button> */}
                        <Image src="/icons/lang.webp" alt="lang" width={192} height={192} className='w-[3.6rem] h-[3.6rem]' />
                    </div>
                </div>
            </div>
        </header>
    );
}

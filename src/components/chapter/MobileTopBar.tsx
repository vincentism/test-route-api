"use client";
import Icon from '@/components/common/Icon';
import Link from 'next/link';
import { Dictionary } from '@/lib/dictionaries';
import { useTranslation } from '@/hooks/useTranslation';

interface MobileTopBarProps {
    visible: boolean;
    novelTitle: string;
    locale: string;
    novelId: string;
    onShare?: () => void;
    dictionary?: Dictionary;
}

export default function MobileTopBar({ visible, novelTitle, locale, novelId, onShare, dictionary }: MobileTopBarProps) {
    const { t } = useTranslation({ dictionary });
    
    return (
        <div className={`z-[999] fixed top-0 left-0 right-0 bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-md border-b border-[#eee] dark:border-[#333] h-[5.6rem] flex items-center justify-between px-[1.6rem] shadow-sm transition-transform duration-300 ${visible ? 'translate-y-0' : '-translate-y-full'}`}>
            <Link
                href={`/${locale}/novel/${novelId}`}
                className="flex items-center justify-center w-[4rem] h-[4rem] rounded-full hover:bg-[#f5f5f5] dark:hover:bg-[#2A2A2A] text-[#333] dark:text-white transition-all active:scale-95"
                aria-label={t('reader.backToNovelDetail')}
            >
                <Icon name="arrowDown" size={22} />
            </Link>

            <h1 className="text-[1.6rem] font-semibold text-[#333] dark:text-white truncate flex-1 mx-[1.2rem] text-center">
                {novelTitle}
            </h1>

            {onShare ? (
                <button
                    onClick={onShare}
                    className="flex items-center justify-center w-[4rem] h-[4rem] rounded-full hover:bg-[#f5f5f5] dark:hover:bg-[#2A2A2A] text-[#333] dark:text-white transition-all active:scale-95"
                    aria-label={t('reader.share')}
                >
                    <Icon name="share" size={20} />
                </button>
            ) : (
                <div className="w-[4rem]"></div>
            )}
        </div>
    );
}


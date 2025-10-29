"use client";
import Icon from '@/components/common/Icon';
import Link from 'next/link';

interface MobileTopBarProps {
    visible: boolean;
    novelTitle: string;
    locale: string;
    novelId: string;
}

export default function MobileTopBar({ visible, novelTitle, locale, novelId }: MobileTopBarProps) {
    return (
        <div className={`z-[999] fixed top-0 left-0 right-0 bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur border-b border-[#eee] dark:border-[#333] h-[56px] flex items-center justify-between px-4  transition-transform duration-300 ${visible ? 'translate-y-0' : '-translate-y-full'}`}>
            <Link
                href={`/${locale}/novel/${novelId}`}
                className="flex items-center text-[#333] dark:text-white"
            >
                <Icon name="arrowDown" size={22} />
            </Link>

            <h1 className="text-[16px] font-medium text-[#333] dark:text-white truncate flex-1 mx-4 text-center">
                {novelTitle}
            </h1>

            <div className="w-[22px]"></div> {/* 占位，保持标题居中 */}
        </div>
    );
}


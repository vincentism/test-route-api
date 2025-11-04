'use client';

import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import { Dictionary } from "@/lib/dictionaries";

interface NavigationBarProps {
    locale: string;
    homeId?: string;
    novelId?: string
    title?: string;
    novelTitle?: string
    className?: string
    dictionary?: Dictionary;
}

export default function NavigationBar({ locale, novelId, title, novelTitle, className, dictionary }: NavigationBarProps) {
    const { t } = useTranslation({ dictionary });
    
    return <div className={`text-[1.3rem] leading-[1.5] line-clamp-1 p-[1.6rem] ${className}`}>
        <Link href={`/${locale}`} className="text-[#999]">{t('navigation.home')} / </Link>
        {novelId ? <Link href={`/${locale}/novel/${novelId}`} className="text-[#999]">{novelTitle} / </Link> : null}
        <span className="text-[#333]">{title}</span>
    </div>
}
import Link from "next/link";

interface NavigationBarProps {
    locale: string;
    homeId?: string;
    novelId?: string
    title?: string;
    novelTitle?: string
}

export default function NavigationBar({ locale, homeId, novelId, title, novelTitle }: NavigationBarProps) {
    return <div className="text-[1.3rem] leading-[1] line-clamp-1 p-[1.6rem]">
        <Link href={`/${locale}`} className="text-[#999]">Home / </Link>
        {novelId ? <Link href={`/${locale}/novel/${novelId}`} className="text-[#999]">{novelTitle} / </Link> : null}
        <span className="text-[#333]">{title}</span>
    </div>
}

import Link from 'next/link';
import Icon from './Icon';

interface SectionHeaderProps {
    title: string;
    moreHref?: string;
    className?: string;
}

export function SectionHeader({
    title,
    moreHref = "#",
    className = ""
}: SectionHeaderProps) {
    return (
        <div className={`flex justify-between items-center h-[5.8rem] px-[1.6rem] leading-[1] ${className}`}>
            <h2 className="text-[1.9rem] font-bold text-black">{title}</h2>
            <Link
                href={moreHref}
                className="text-[#999] text-[1.4rem] hover:text-[#666] transition-colors flex items-center gap-1"
            >
                More <Icon name="more" size={8} className="text-[#999]" />
            </Link>
        </div>
    );
}


export function DesktopSectionHeader({
    title,
    moreHref = "#",
    className = ""
}: SectionHeaderProps) {
    return (
        <div className={`flex justify-between items-center leading-[1] ${className}`}>
            <h2 className="text-[22px] font-bold text-black">{title}</h2>
            <Link
                href={moreHref}
                className="text-[#999] text-[16px] hover:text-[#666] transition-colors flex items-center gap-1"
            >
                More <Icon name="more" size={10} className="text-[#999]" />
            </Link>
        </div>
    );
}

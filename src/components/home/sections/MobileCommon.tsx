import ImageWithFallback from "@/components/common/ImageWithFallback";
import { SectionHeader } from "@/components/common/SectionHeader";
import { ColumnItem } from "@/types/api";
import Link from "next/link";
import { formatRoutePath, isRTL } from "@/lib/util";
import { SeoPageType } from "@/lib/app-config";

interface StyleSectionProps {
    title: string;
    category: string;
    columnData?: ColumnItem;
    locale: string;
}

//   STYLE_0 = '0',    // 排行榜
//   STYLE_1 = '1',    // 上图下文-左右滑动
//   STYLE_2 = '2',    // 左图右文-上下划动
//   STYLE_3 = '3',    // 上图下文-双列上下划动
//   STYLE_4 = '4',    // 上图下文-三列上下滑动
//   STYLE_5 = '5',    // 上图下详情-左右滑动
//   STYLE_6 = '6',    // 上单个详情下列表-左右滑动



export function Style1({ title, columnData, locale }: StyleSectionProps) {
    // 获取小说数据
    const novels = columnData?.novelList || [];

    return (
        <div className="bg-white pb-[2rem] mb-[1rem]">
            <SectionHeader title={title} />

            <div className="pl-[1.6rem] pr-[0.3rem] overflow-x-auto whitespace-nowrap leading-1">
                {novels.map((novel) => (
                    <Link href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id, SeoPageType.NOVEL_DETAIL)}`} key={novel.id} className="w-[9.5rem] inline-block mr-[1.3rem] align-top">
                        <div className="w-full h-[13.2rem]">
                            <ImageWithFallback
                                width={95}
                                height={132}
                                src={novel.cover}
                                alt={novel.title}
                                className="w-full h-full object-cover rounded-[0.8rem]"
                                fallbackClassName="w-full h-full bg-gray-300 rounded-lg"
                            />
                        </div>

                        <div className="text-[1.4rem] text-[#333] leading-[1.8rem] font-bold line-clamp-2 mt-[0.3rem]"><span>{novel.title}</span></div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

export function Style2({ title,  columnData, locale }: StyleSectionProps) {
    // 获取小说数据
    const novels = columnData?.novelList || [];

    return (
        <div className="bg-white pb-[2rem] mb-[1rem]">
            <SectionHeader title={title} />

            <div className="px-[1.6rem] flex flex-col space-y-[2rem]">
                {novels.map((novel) => (
                    <Link href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id, SeoPageType.NOVEL_DETAIL)}`} key={novel.id} className="flex h-[11.4rem]">
                        <div className="w-[8.2rem] min-w-[8.2rem] h-full">
                            <ImageWithFallback
                                width={95}
                                height={132}
                                src={novel.cover}
                                alt={novel.title}
                                className="w-full h-full object-cover rounded-[0.8rem]"
                                fallbackClassName="w-full h-full bg-gray-300 rounded-[0.8rem]"
                            />
                        </div>
                        <div className="flex-1 h-full   relative">
                            <div className="absolute top-0 left-0 w-full h-full flex flex-col justify-between pt-[0.6rem] pb-[0.8rem] px-[0.9rem]">
                                <div>
                                    <h5 className="text-[1.4rem] text-[#333] leading-[1.8rem] font-bold line-clamp-1"><span>{novel.title}</span></h5>
                                    <div className="text-[1.3rem] text-[#888] leading-[1.9rem] line-clamp-2 mt-[0.9rem]"><span>{novel.summary}</span></div>
                                </div>

                                <div className="line-clamp-1 w-full">
                                    {novel.tagList.map((tag, index) => (
                                        <div key={index} className="text-[1.1rem] inline-block h-[1.8rem] leading-[1.8rem] px-[1rem] bg-[#F4F5F6] rounded-[1.1rem] mr-[0.5rem] text-[var(--color-primary)]"><span>{tag.name}</span></div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

export function Style3({ title, columnData, locale }: StyleSectionProps) {
    // 获取小说数据
    const novels = columnData?.novelList || [];

    return (
        <div className="bg-white pb-[2rem] mb-[1rem]">
            <SectionHeader title={title} />

            <div className="px-[1.6rem]">
                {novels.map((novel, index) => (
                    <Link href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id, SeoPageType.NOVEL_DETAIL)}`} key={novel.id} style={isRTL(locale) ? { marginLeft: (index + 1) % 2 === 0 ? '0' : '1.3rem' } : { marginRight: (index + 1) % 2 === 0 ? '0' : '1.3rem' }} className="w-[16.5rem] inline-block  align-top mb-[2rem]">
                        <div className="w-full h-[23.0rem]">
                            <ImageWithFallback
                                width={95}
                                height={132}
                                src={novel.cover}
                                alt={novel.title}
                                className="w-full h-full object-cover rounded-[0.8rem]"
                                fallbackClassName="w-full h-full bg-gray-300 rounded-lg"
                            />
                        </div>

                        <div className="text-[1.4rem] text-[#333] leading-[1.8rem] font-bold line-clamp-2 mt-[0.3rem]"><span>{novel.title}</span></div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { NovelCard } from "@/components/common/NovelCard";
import { DesktopSectionHeader } from "@/components/common/SectionHeader";
import { ColumnItem } from "@/types/api";
import Link from "next/link";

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



export function Style1({ title, category, columnData, locale }: StyleSectionProps) {
    // 获取小说数据
    const novels = (columnData?.novelList || []).slice(0, 6);

    return (
        <div className="bg-white  pb-4">
            <DesktopSectionHeader title={title} />

            <div className="flex py-4 overflow-hidden leading-1">
                {novels.map((novel) => (
                    <NovelCard
                        key={novel.id}
                        novel={novel}
                        locale={locale}
                        className="w-1/6 px-2"
                        imageWidth={240}
                        imageHeight={336}
                        showSummary={false}
                        showTags={false}
                    />
                ))}
            </div>
        </div>
    );
}

export function Style2({ title, category, columnData, locale }: StyleSectionProps) {
    // 获取小说数据
    const novels = (columnData?.novelList || []).slice(0, 6);

    return (
        <div className="bg-white">
            <DesktopSectionHeader title={title} />

            <div className="flex flex-wrap py-4">
                {novels.map((novel) => (
                    <Link href={`/${locale}/novel/${novel.title.replaceAll(' ', '-')}_${novel.id}`} key={novel.id} className="flex flex-1/3 mb-4 px-2">
                        <div className="w-[128px] h-[180px]">
                            <ImageWithFallback
                                width={128}
                                height={180}
                                src={novel.cover}
                                alt={novel.title}
                                className="w-full h-full object-cover rounded-sm"
                                fallbackClassName="w-full h-full bg-gray-300 rounded-sm"
                            />
                        </div>
                        <div className="flex-1 h-full relative">
                            <div className="absolute top-0 left-0 w-full h-full flex flex-col justify-between pt-1 pb-2 pl-2">
                                <div>
                                    <h5 className="text-[18px] text-[#333] leading-[23px] font-bold line-clamp-1"><span>{novel.title}</span></h5>
                                    <div className="text-[14px] text-[#888] leading-[19px] line-clamp-3 mt-2"><span>{novel.summary}</span></div>
                                </div>

                                <div className="line-clamp-1 w-full">
                                    {novel.tagList.map((tag, index) => (
                                        <div key={index} className="inline-block px-2 text-[12px] bg-[#F4F5F6] rounded-sm mr-1 text-[#FF598A]"><span>{tag.name}</span></div>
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

export function Style3({ title, category, columnData, locale }: StyleSectionProps) {
    // 获取小说数据
    const novels = columnData?.novelList || [];

    return (
        <div className="bg-white pb-4">
            <DesktopSectionHeader title={title} />

            <div className="flex flex-wrap leading-1 py-4">
                {novels.map((novel) => (
                    <NovelCard
                        key={novel.id}
                        novel={novel}
                        locale={locale}
                        className="w-1/6 mb-4 px-2"
                        imageWidth={240}
                        imageHeight={336}
                        showSummary={false}
                        showTags={false}
                    />
                ))}
            </div>
        </div>
    );
}
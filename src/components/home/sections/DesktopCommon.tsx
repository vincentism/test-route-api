'use client';

import Icon from "@/components/common/Icon";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { NovelCard } from "@/components/common/NovelCard";
import { ColumnItem } from "@/types/api";
import Link from "next/link";
import { useState } from "react";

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
    const [currentPage, setCurrentPage] = useState(0);

    // 每页显示6本小说
    const itemsPerPage = 6;
    const totalPages = Math.ceil(novels.length / itemsPerPage);

    // 导航函数
    const handlePrevious = () => {
        if (currentPage > 0) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNext = () => {
        if (currentPage < totalPages - 1) {
            setCurrentPage(currentPage + 1);
        }
    };

    // 判断按钮是否禁用
    const isPrevDisabled = currentPage === 0;
    const isNextDisabled = currentPage >= totalPages - 1 || novels.length === 0;

    return (
        <div className="bg-white pb-4">
            {/* 标题和切换按钮在同一行 */}
            <div className="flex items-center justify-between px-4 pt-6">
                <h2 className="text-[24px] font-bold text-[#333]">{title}</h2>

                {/* 右侧切换按钮 */}
                {totalPages > 1 && (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrevious}
                            disabled={isPrevDisabled}
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isPrevDisabled
                                ? 'bg-gray-200 cursor-not-allowed opacity-50'
                                : 'bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400 cursor-pointer'
                                }`}
                            aria-label="Previous"
                        >
                            <Icon name="more" className="rotate-180" size={16} color={isPrevDisabled ? '#999' : '#333'} />
                        </button>

                        <button
                            onClick={handleNext}
                            disabled={isNextDisabled}
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isNextDisabled
                                ? 'bg-gray-200 cursor-not-allowed opacity-50'
                                : 'bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400 cursor-pointer'
                                }`}
                            aria-label="Next"
                        >
                            <Icon name="more" size={16} color={isNextDisabled ? '#999' : '#333'} />
                        </button>
                    </div>
                )}
            </div>

            {/* 轮播内容 */}
            <div className="overflow-hidden px-2 pt-4">
                <div
                    className="flex transition-transform duration-500 ease-in-out"
                    style={{
                        transform: `translateX(-${currentPage * 100}%)`
                    }}
                >
                    {Array.from({ length: totalPages }).map((_, pageIndex) => {
                        const pageNovels = novels.slice(
                            pageIndex * itemsPerPage,
                            (pageIndex + 1) * itemsPerPage
                        );

                        return (
                            <div key={pageIndex} className="flex min-w-full leading-1">
                                {pageNovels.map((novel) => (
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
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export function Style2({ title, columnData, locale }: StyleSectionProps) {
    // 获取小说数据
    const novels = columnData?.novelList || [];
    const [currentPage, setCurrentPage] = useState(0);

    // 每页显示6本小说
    const itemsPerPage = 6;
    const totalPages = Math.ceil(novels.length / itemsPerPage);

    // 导航函数
    const handlePrevious = () => {
        if (currentPage > 0) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNext = () => {
        if (currentPage < totalPages - 1) {
            setCurrentPage(currentPage + 1);
        }
    };

    // 判断按钮是否禁用
    const isPrevDisabled = currentPage === 0;
    const isNextDisabled = currentPage >= totalPages - 1 || novels.length === 0;

    return (
        <div className="bg-white">
            {/* 标题和切换按钮在同一行 */}
            <div className="flex items-center justify-between px-4 pt-6 pb-4">
                <h2 className="text-[24px] font-bold text-[#333]">{title}</h2>

                {/* 右侧切换按钮 */}
                {totalPages > 1 && (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrevious}
                            disabled={isPrevDisabled}
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isPrevDisabled
                                ? 'bg-gray-200 cursor-not-allowed opacity-50'
                                : 'bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400 cursor-pointer'
                                }`}
                            aria-label="Previous"
                        >
                            <Icon name="more" className="rotate-180" size={16} color={isPrevDisabled ? '#999' : '#333'} />
                        </button>

                        <button
                            onClick={handleNext}
                            disabled={isNextDisabled}
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isNextDisabled
                                ? 'bg-gray-200 cursor-not-allowed opacity-50'
                                : 'bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400 cursor-pointer'
                                }`}
                            aria-label="Next"
                        >
                            <Icon name="more" size={16} color={isNextDisabled ? '#999' : '#333'} />
                        </button>
                    </div>
                )}
            </div>

            {/* 轮播内容 */}
            <div className="overflow-hidden px-2">
                <div
                    className="flex transition-transform duration-500 ease-in-out"
                    style={{
                        transform: `translateX(-${currentPage * 100}%)`
                    }}
                >
                    {Array.from({ length: totalPages }).map((_, pageIndex) => {
                        const pageNovels = novels.slice(
                            pageIndex * itemsPerPage,
                            (pageIndex + 1) * itemsPerPage
                        );

                        return (
                            <div key={pageIndex} className="flex flex-wrap min-w-full">
                                {pageNovels.map((novel) => (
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
                                                        <div key={index} className="inline-block px-2 text-[12px] bg-[#F4F5F6] rounded-sm mr-1 text-[var(--color-primary)]"><span>{tag.name}</span></div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export function Style3({ title, columnData, locale }: StyleSectionProps) {
    // 获取小说数据 - 显示所有，不分页
    const novels = columnData?.novelList || [];

    return (
        <div className="bg-white pb-4">
            {/* 标题 */}
            <div className="px-4 pt-6 pb-4">
                <h2 className="text-[24px] font-bold text-[#333]">{title}</h2>
            </div>

            <div className="flex flex-wrap leading-1 px-2">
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
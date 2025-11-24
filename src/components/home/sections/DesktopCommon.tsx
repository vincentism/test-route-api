'use client';

import Icon from "@/components/common/Icon";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { NovelCard } from "@/components/common/NovelCard";
import { ColumnItem } from "@/types/api";
import Link from "next/link";
import { useState } from "react";
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';
import { formatRoutePath } from '@/lib/util';
import { SeoPageType } from "@/lib/app-config";

interface StyleSectionProps {
    title: string;
    category: string;
    columnData?: ColumnItem;
    locale: string;
    dictionary?: Dictionary;
    animationDelay?: string;
}

//   STYLE_0 = '0',    // 排行榜
//   STYLE_1 = '1',    // 上图下文-左右滑动
//   STYLE_2 = '2',    // 左图右文-上下划动
//   STYLE_3 = '3',    // 上图下文-双列上下划动
//   STYLE_4 = '4',    // 上图下文-三列上下滑动
//   STYLE_5 = '5',    // 上图下详情-左右滑动
//   STYLE_6 = '6',    // 上单个详情下列表-左右滑动


export function Style1({ title, columnData, locale, dictionary, animationDelay = '0ms' }: StyleSectionProps) {
    // 获取小说数据
    const novels = columnData?.novelList || [];
    const [currentPage, setCurrentPage] = useState(0);
    const { t } = useTranslation({ dictionary });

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
        <section 
            className="relative bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-500 animate-fade-in-up"
            style={{ animationDelay }}
            aria-labelledby={`section-title-${title}`}
        >
            {/* 装饰性渐变条 */}
            <div className="absolute top-0 left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-[var(--color-primary)]/30 to-transparent"></div>
            
            {/* 标题和导航区域 */}
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-1 h-6 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                    <h2 id={`section-title-${title}`} className="text-2xl font-semibold text-slate-900">
                        {title}
                    </h2>
                </div>

                {/* 现代化导航按钮 */}
                {totalPages > 1 && (
                    <nav className="flex items-center gap-2" aria-label={`${title} navigation`}>
                        <button
                            onClick={handlePrevious}
                            disabled={isPrevDisabled}
                            className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                                isPrevDisabled
                                    ? 'bg-slate-100 cursor-not-allowed opacity-50'
                                    : 'bg-white border border-slate-200 hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5 hover:scale-105 shadow-sm hover:shadow-md'
                            }`}
                            aria-label={t('common.previous') || 'Previous'}
                        >
                            <Icon 
                                name="more" 
                                className="rotate-180 transition-transform duration-300 group-hover:scale-110" 
                                size={16} 
                                color={isPrevDisabled ? '#94a3b8' : 'var(--color-primary)'} 
                            />
                        </button>

                        <button
                            onClick={handleNext}
                            disabled={isNextDisabled}
                            className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                                isNextDisabled
                                    ? 'bg-slate-100 cursor-not-allowed opacity-50'
                                    : 'bg-white border border-slate-200 hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5 hover:scale-105 shadow-sm hover:shadow-md'
                            }`}
                            aria-label={t('common.next') || 'Next'}
                        >
                            <Icon 
                                name="more" 
                                className="transition-transform duration-300 group-hover:scale-110" 
                                size={16} 
                                color={isNextDisabled ? '#94a3b8' : 'var(--color-primary)'} 
                            />
                        </button>
                    </nav>
                )}
            </header>

            {/* 轮播内容区域 */}
            <div className="relative overflow-hidden rounded-lg pt-6">
                <div
                    className="flex transition-transform duration-500 ease-out"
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
                            <div key={pageIndex} className="flex min-w-full gap-4">
                                {pageNovels.map((novel, novelIndex) => (
                                    <div
                                        key={novel.id}
                                        className="w-1/6 animate-fade-in-up"
                                        style={{ animationDelay: `${novelIndex * 100}ms` }}
                                    >
                                        <NovelCard
                                            novel={novel}
                                            locale={locale}
                                            className=""
                                            imageWidth={240}
                                            imageHeight={336}
                                            showSummary={false}
                                            showTags={false}
                                        />
                                    </div>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 页面指示器 */}
            {totalPages > 1 && (
                <div className="flex justify-center mt-6 gap-2">
                    {Array.from({ length: totalPages }).map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentPage(index)}
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                index === currentPage
                                    ? 'bg-[var(--color-primary)] w-6'
                                    : 'bg-slate-300 hover:bg-slate-400'
                            }`}
                            aria-label={`Go to page ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export function Style2({ title, columnData, locale, dictionary, animationDelay = '0ms' }: StyleSectionProps) {
    // 获取小说数据
    const novels = columnData?.novelList || [];
    const [currentPage, setCurrentPage] = useState(0);
    const { t } = useTranslation({ dictionary });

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
        <section 
            className="relative bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-500 animate-fade-in-up"
            style={{ animationDelay }}
            aria-labelledby={`section-title-${title}`}
        >
            {/* 装饰性渐变条 */}
            <div className="absolute top-0 left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-[var(--color-primary)]/30 to-transparent"></div>
            
            {/* 标题和导航区域 */}
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-1 h-6 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                    <h2 id={`section-title-${title}`} className="text-2xl font-semibold text-slate-900">
                        {title}
                    </h2>
                </div>

                {/* 现代化导航按钮 */}
                {totalPages > 1 && (
                    <nav className="flex items-center gap-2" aria-label={`${title} navigation`}>
                        <button
                            onClick={handlePrevious}
                            disabled={isPrevDisabled}
                            className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                                isPrevDisabled
                                    ? 'bg-slate-100 cursor-not-allowed opacity-50'
                                    : 'bg-white border border-slate-200 hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5 hover:scale-105 shadow-sm hover:shadow-md'
                            }`}
                            aria-label={t('common.previous') || 'Previous'}
                        >
                            <Icon 
                                name="more" 
                                className="rotate-180 transition-transform duration-300 group-hover:scale-110" 
                                size={16} 
                                color={isPrevDisabled ? '#94a3b8' : 'var(--color-primary)'} 
                            />
                        </button>

                        <button
                            onClick={handleNext}
                            disabled={isNextDisabled}
                            className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                                isNextDisabled
                                    ? 'bg-slate-100 cursor-not-allowed opacity-50'
                                    : 'bg-white border border-slate-200 hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5 hover:scale-105 shadow-sm hover:shadow-md'
                            }`}
                            aria-label={t('common.next') || 'Next'}
                        >
                            <Icon 
                                name="more" 
                                className="transition-transform duration-300 group-hover:scale-110" 
                                size={16} 
                                color={isNextDisabled ? '#94a3b8' : 'var(--color-primary)'} 
                            />
                        </button>
                    </nav>
                )}
            </header>

            {/* 轮播内容区域 - 横向布局 */}
            <div className="relative overflow-hidden rounded-lg pt-6">
                <div
                    className="flex transition-transform duration-500 ease-out"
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
                            <div key={pageIndex} className="flex flex-wrap min-w-full gap-4">
                                {pageNovels.map((novel, novelIndex) => (
                                    <article 
                                        key={novel.id}
                                        className="group flex w-[calc(50%-0.5rem)] bg-white rounded-lg border border-slate-200/60 hover:border-[var(--color-primary)]/40 transition-all duration-300 hover:shadow-md hover:shadow-[var(--color-primary)]/10 hover:-translate-y-1 animate-fade-in-up"
                                        style={{ animationDelay: `${novelIndex * 100}ms` }}
                                    >
                                        <Link 
                                            href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id, SeoPageType.NOVEL_DETAIL)}`} 
                                            className="flex w-full p-4"
                                            aria-label={`Read ${novel.title}`}
                                        >
                                            {/* 图片区域 */}
                                            <div className="relative w-24 h-32 flex-shrink-0 overflow-hidden rounded-lg">
                                                <ImageWithFallback
                                                    width={96}
                                                    height={128}
                                                    src={novel.cover}
                                                    alt={novel.title}
                                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                    fallbackClassName="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg"
                                                />
                                                {/* 悬浮时的渐变蒙层 */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                            </div>

                                            {/* 内容区域 */}
                                            <div className="flex-1 ml-4 flex flex-col justify-between">
                                                <div>
                                                    <h3 className="text-lg font-semibold text-slate-900 group-hover:text-[var(--color-primary)] transition-colors duration-300 line-clamp-1 mb-2">
                                                        {novel.title}
                                                    </h3>
                                                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-3">
                                                        {novel.summary}
                                                    </p>
                                                </div>

                                                {/* 标签区域 */}
                                                <div className="flex flex-wrap gap-1">
                                                    {novel.tagList.slice(0, 3).map((tag, index) => (
                                                        <span
                                                            key={index}
                                                            className="inline-block px-2 py-1 text-xs bg-[var(--color-primary)]/10 text-[var(--color-primary)] rounded-md font-medium group-hover:bg-[var(--color-primary)]/20 transition-colors duration-300"
                                                        >
                                                            {tag.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* 悬浮时显示的箭头 */}
                                            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                                                <div className="w-8 h-8 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center">
                                                    <svg className="w-4 h-4 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                    </svg>
                                                </div>
                                            </div>
                                        </Link>
                                    </article>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 页面指示器 */}
            {totalPages > 1 && (
                <div className="flex justify-center mt-6 gap-2">
                    {Array.from({ length: totalPages }).map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentPage(index)}
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                index === currentPage
                                    ? 'bg-[var(--color-primary)] w-6'
                                    : 'bg-slate-300 hover:bg-slate-400'
                            }`}
                            aria-label={`Go to page ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export function Style3({ title, columnData, locale, dictionary, animationDelay = '0ms' }: StyleSectionProps) {
    // 获取小说数据 - 显示所有，不分页
    const novels = columnData?.novelList || [];
    const { t } = useTranslation({ dictionary });

    return (
        <section 
            className="relative bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-500 animate-fade-in-up"
            style={{ animationDelay }}
            aria-labelledby={`section-title-${title}`}
        >
            {/* 装饰性渐变条 */}
            <div className="absolute top-0 left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-[var(--color-primary)]/30 to-transparent"></div>
            
            {/* 标题区域 */}
            <header className="mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-1 h-6 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                    <h2 id={`section-title-${title}`} className="text-2xl font-semibold text-slate-900">
                        {title}
                    </h2>
                </div>
                <p className="text-slate-600 text-sm mt-2 ml-4">
                    {t('home.totalNovels')?.replace('{count}', novels.length.toString()) || `${novels.length} novels available`}
                </p>
            </header>

            {/* 网格布局 - 响应式6列 */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {novels.map((novel, index) => (
                    <div 
                        key={novel.id}
                        className="animate-fade-in-up h-full"
                        style={{ animationDelay: `${index * 50}ms` }}
                    >
                        <NovelCard
                            novel={novel}
                            locale={locale}
                            className=""
                            imageWidth={240}
                            imageHeight={336}
                            showSummary={false}
                            showTags={false}
                        />
                    </div>
                ))}
            </div>

            {/* 如果没有小说，显示空状态 */}
            {novels.length === 0 && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-slate-900 mb-2">
                        {t('home.noNovelsAvailable') || 'No novels available'}
                    </h3>
                    <p className="text-slate-600">
                        {t('home.checkBackLater') || 'Check back later for new content'}
                    </p>
                </div>
            )}
        </section>
    );
}
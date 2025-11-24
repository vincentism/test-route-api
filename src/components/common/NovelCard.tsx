'use client';

import ImageWithFallback from "@/components/common/ImageWithFallback";
import { NovelItem } from "@/types/api";
import Link from "next/link";
import { formatRoutePath } from "@/lib/util";
import { SeoPageType } from "@/lib/app-config";

interface NovelCardProps {
    novel: NovelItem;
    locale: string;
    className?: string;
    imageWidth?: number;
    imageHeight?: number;
    showSummary?: boolean;
    showTags?: boolean;
}

export function NovelCard({
    novel,
    locale,
    className = "",
    imageWidth = 240,
    imageHeight = 336,
    showSummary = true,
    showTags = false
}: NovelCardProps) {
    return (
        <article className={`group relative h-full flex flex-col ${className}`}>
            <Link
                href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id, SeoPageType.NOVEL_DETAIL)}`}
                className="relative h-full flex flex-col"
                aria-label={`Read ${novel.title}`}
            >
                {/* 图片容器 - 现代化设计 */}
                <div className="relative overflow-hidden rounded-xl border border-slate-200/60 bg-white shadow-sm transition-all duration-500 ease-out group-hover:shadow-xl group-hover:shadow-[var(--color-primary)]/20 group-hover:-translate-y-2 group-hover:border-[var(--color-primary)]/30">
                    <div className="aspect-[3/4] overflow-hidden">
                        <ImageWithFallback
                            width={imageWidth}
                            height={imageHeight}
                            src={novel.cover}
                            alt={novel.title}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                            fallbackClassName="w-full h-full bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 flex items-center justify-center"
                        />
                    </div>

                    {/* 现代化渐变蒙层 */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 transition-all duration-500 ease-out group-hover:opacity-100 backdrop-blur-[1px]" />

                    {/* 悬停时显示的内容 - 重新设计 */}
                    <div className="absolute inset-0 p-4 flex flex-col justify-end opacity-0 transition-all duration-500 ease-out group-hover:opacity-100">
                        {/* 标题 */}
                        <h3 className="text-white text-lg font-bold mb-2 transform translate-y-6 transition-all duration-500 ease-out group-hover:translate-y-0 line-clamp-2 drop-shadow-lg">
                            {novel.title}
                        </h3>

                        {/* 作者信息 */}
                        {novel.author && (
                            <p className="text-white/90 text-sm mb-3 transform translate-y-6 transition-all duration-500 ease-out delay-75 group-hover:translate-y-0 drop-shadow-md">
                                By {novel.author}
                            </p>
                        )}

                        {/* 简介 */}
                        {showSummary && novel.summary && (
                            <p className="text-white/85 text-sm mb-4 transform translate-y-6 transition-all duration-500 ease-out delay-100 group-hover:translate-y-0 line-clamp-3 leading-relaxed drop-shadow-md">
                                {novel.summary}
                            </p>
                        )}

                        {/* 标签 */}
                        {showTags && novel.tagList && novel.tagList.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-4 transform translate-y-6 transition-all duration-500 ease-out delay-150 group-hover:translate-y-0">
                                {novel.tagList.slice(0, 3).map((tag, index) => (
                                    <span
                                        key={index}
                                        className="px-2.5 py-1 text-xs bg-white/25 text-white rounded-full backdrop-blur-sm border border-white/20 font-medium"
                                    >
                                        {tag.name}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* 现代化阅读按钮 */}
                        <div className="transform translate-y-6 transition-all duration-500 ease-out delay-200 group-hover:translate-y-0">
                            <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-xl hover:shadow-[var(--color-primary)]/40 transition-all duration-300 ease-out hover:scale-105 backdrop-blur-sm border border-white/20">
                                <span>Read Now</span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* 右上角装饰 */}
                    <div className="absolute top-3 right-3 w-8 h-8 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 delay-300">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </div>
                </div>

                {/* 默认状态下显示的标题 - 现代化设计 */}
                <div className="mt-4 px-1 transition-all duration-500 ease-out group-hover:transform group-hover:-translate-y-2 flex-1 flex flex-col">
                    <h3 className="text-slate-900 text-base font-semibold line-clamp-2 leading-tight mb-1 group-hover:text-[var(--color-primary)] transition-colors duration-300 h-[2.5rem]">
                        {novel.title}
                    </h3>
                    {novel.author && (
                        <p className="text-slate-500 text-sm line-clamp-1 h-[1.25rem]">
                            {novel.author}
                        </p>
                    )}
                    
                    {/* 底部装饰线 */}
                    <div className="w-0 h-0.5 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full mt-2 transition-all duration-300 group-hover:w-8"></div>
                </div>
            </Link>
        </article>
    );
}

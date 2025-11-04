'use client';

import { NovelChapterListItem } from "@/types/api";
import Link from 'next/link';
import { useState } from 'react';
import Icon from '../../common/Icon';
import { Dictionary } from "@/lib/dictionaries";
import { useTranslation } from "@/hooks/useTranslation";

interface ChapterPreviewProps {
    firstChapter: NovelChapterListItem;
    novelId: string;
    locale: string;
    dictionary?: Dictionary;
}

export default function ChapterPreview({ firstChapter, novelId, locale, dictionary }: ChapterPreviewProps) {
    const { t } = useTranslation({ dictionary });
    const [isExpanded, setIsExpanded] = useState(false);

    if (!firstChapter) return null;

    return (
        <article className="bg-gradient-to-br from-white to-gray-50/50 rounded-2xl border border-gray-200/60 p-8 shadow-lg shadow-gray-100/50 backdrop-blur-sm">
            <header className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3 relative">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-6 bg-[var(--color-primary)] rounded-full shadow-sm"></div>
                        <div className="w-1 h-4 bg-[var(--color-primary-light)] rounded-full opacity-60"></div>
                    </div>
                    <span className="bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                        {t('novel.firstChapter')}
                    </span>
                    <div className="absolute -bottom-2 left-8 w-12 h-0.5 bg-[var(--color-primary)] rounded-full opacity-60"></div>
                </h2>
            </header>
            <div className="relative">
                <div className={`prose prose-gray max-w-none transition-all duration-500 ease-out ${
                    isExpanded ? 'max-h-none' : 'max-h-48 overflow-hidden'
                }`}>
                    <div className="whitespace-pre-wrap text-gray-700 leading-relaxed text-base">
                        {firstChapter.content}
                    </div>
                </div>
                
                {/* 渐变遮罩效果 */}
                {!isExpanded && firstChapter.content && firstChapter.content.length > 500 && (
                    <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent pointer-events-none"></div>
                )}
                
                {/* 展开/收起按钮 */}
                {firstChapter.content && firstChapter.content.length > 500 && (
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="group mt-6 inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-primary)]/5 hover:bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] font-semibold rounded-xl border border-[var(--color-primary)]/20 hover:border-[var(--color-primary)]/30 transition-all duration-300 hover:shadow-md hover:shadow-[var(--color-primary)]/10"
                        aria-expanded={isExpanded}
                        aria-controls="chapter-content"
                    >
                        <span>{isExpanded ? t('novel.showLess') : t('novel.showMore')}</span>
                        <Icon
                            name="arrowDown"
                            size={16}
                            color="currentColor"
                            className={`transition-transform duration-300 group-hover:scale-110 ${isExpanded ? 'rotate-180' : ''}`}
                        />
                    </button>
                )}
            </div>

            {/* 操作按钮区域 */}
            <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-gray-200/60">
                <Link
                    href={`/${locale}/novel/${novelId}/${firstChapter.title.replaceAll(' ', '-')}_${firstChapter.id}`}
                    className="group relative bg-[var(--color-primary)] text-white px-8 py-4 rounded-2xl font-semibold shadow-lg shadow-[var(--color-primary)]/20 hover:shadow-xl hover:shadow-[var(--color-primary)]/30 hover:-translate-y-1 transition-all duration-300 ease-out overflow-hidden text-center"
                >
                    <div className="absolute inset-0 bg-[var(--color-primary-hover)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="relative flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                        <span>{t('reader.startReading')}</span>
                    </div>
                </Link>
                <button className="group relative bg-white border-2 border-[var(--color-primary)] text-[var(--color-primary)] px-8 py-4 rounded-2xl font-semibold hover:bg-[var(--color-primary)] hover:text-white transition-all duration-300 ease-out text-center">
                    <div className="flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        <span>{t('reader.download')}</span>
                    </div>
                </button>
            </div>
        </article>
    );
}

'use client';

import { NovelChapterListItem } from "@/types/api";
import Link from 'next/link';
import { useState } from 'react';
import Icon from '../../common/Icon';

interface ChapterPreviewProps {
    firstChapter: NovelChapterListItem;
    novelId: string;
    locale: string;
}

export default function ChapterPreview({ firstChapter, novelId, locale }: ChapterPreviewProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!firstChapter) return null;

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 flex items-center gap-2">
                <div className="w-1 h-6 bg-purple-600 rounded-full"></div>
                Chapter 1
            </h2>
            <div className="prose prose-gray max-w-none">
                <div className={`whitespace-pre-wrap text-gray-700 leading-relaxed transition-all duration-300 ${isExpanded ? '' : 'line-clamp-6'
                    }`}>
                    {firstChapter.content || 'Chapter content not available for preview'}
                </div>
            </div>

            {/* 展开/收起按钮 */}
            {firstChapter.content && firstChapter.content.length > 500 && (
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="mt-4 text-[var(--color-primary)] hover:text-[var(--color-primary-light)] font-semibold flex items-center gap-2 transition-colors"
                >
                    <span>{isExpanded ? 'Show Less' : 'Show More'}</span>
                    <Icon
                        name="arrowDown"
                        size={16}
                        color="currentColor"
                        className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                    />
                </button>
            )}

            <div className="flex gap-4 mt-6">
                <Link
                    href={`/${locale}/novel/${novelId}/${firstChapter.title.replaceAll(' ', '-')}_${firstChapter.id}`}
                    className="bg-[var(--color-primary)] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[var(--color-primary-light)] transition-colors"
                >
                    Next Chapter
                </Link>
                <button className="bg-[var(--color-primary)] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[var(--color-primary-light)] transition-colors">
                    Download
                </button>
            </div>
        </div>
    );
}

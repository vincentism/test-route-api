'use client';

import { NovelChapterListItem, NovelItem } from '@/types/api';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Icon from '../common/Icon';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';
import { useAppDownload } from '@/hooks/useAppDownload';

interface NovelDetailProps {
    firstChapter: NovelChapterListItem;
    nextUrl: string
    dictionary?: Dictionary;
    locale: string;
    novel: NovelItem;
}

/**
 * 小说详情组件 - 支持一屏高度限制和渐变背景展开
 */
export default function NovelDetail({ firstChapter, nextUrl, dictionary, locale, novel }: NovelDetailProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [showGradient, setShowGradient] = useState(false);
    const { t } = useTranslation({ dictionary });
    const contentRef = useRef<HTMLDivElement>(null);
    const { handleDownload } = useAppDownload({
        sourceCode: novel?.code,
        lang: locale,
    });

    useEffect(() => {
        const checkContentHeight = () => {
            if (contentRef.current) {
                const contentHeight = contentRef.current.scrollHeight;
                const maxHeight = window.innerHeight * 0.8; // 一屏高度的80%

                if (contentHeight > maxHeight) {
                    setShowGradient(true);
                }
            }
        };

        checkContentHeight();
        window.addEventListener('resize', checkContentHeight);

        return () => {
            window.removeEventListener('resize', checkContentHeight);
        };
    }, [firstChapter.content]);

    const toggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <div className="px-[1.6rem] py-[2rem]">
            <h2 className="text-gray-900 text-[1.8rem] font-bold mb-[1.6rem] flex items-center">
                <div className="w-[0.4rem] h-[1.8rem] bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                <span className='w-[1rem] inline-block'></span>
                {firstChapter?.title}
            </h2>

            <div className="relative">
                <div
                    ref={contentRef}
                    className={`whitespace-pre-line w-full text-[1.6rem] leading-[2.4rem] text-gray-700 transition-all duration-300 ${
                        isExpanded ? '' : 'max-h-[80vh] overflow-hidden'
                    }`}
                >
                    <span>{firstChapter.content}</span>
                </div>

                {/* 渐变背景和展开按钮 */}
                {showGradient && !isExpanded && (
                    <div className="absolute bottom-0 left-0 right-0 h-[8rem] bg-gradient-to-t from-white via-white/80 to-transparent flex items-end justify-center pb-[1.6rem]">
                        <button
                            className="flex items-center justify-center bg-white rounded-full w-[4.4rem] h-[4.4rem] shadow-xl hover:shadow-2xl active:scale-95 transition-all duration-300 border border-gray-100"
                            onClick={toggleExpanded}
                        >
                            <Icon
                                name="arrowDown"
                                size={18}
                                color="#6B7280"
                                className="transition-transform duration-300"
                            />
                        </button>
                    </div>
                )}

                {/* 收起按钮 - 只在展开状态下显示 */}
                {isExpanded && (
                    <div className="flex justify-center mt-[2rem]">
                        <button
                            className="flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 rounded-full w-[4.4rem] h-[4.4rem] shadow-lg hover:shadow-xl active:scale-95 transition-all duration-300"
                            onClick={toggleExpanded}
                        >
                            <Icon
                                name="arrowDown"
                                size={18}
                                color="#6B7280"
                                className="rotate-180 transition-transform duration-300"
                            />
                        </button>
                    </div>
                )}
            </div>

            {/* 操作按钮区域 - 优化设计 */}
            <div className="flex space-x-[1.2rem] mt-[2.4rem]">
                <Link 
                    href={nextUrl} 
                    className="flex-1 flex items-center justify-center h-[5.2rem] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] hover:from-[var(--color-primary-light)] hover:to-[var(--color-primary)] text-white rounded-[1.2rem] shadow-lg hover:shadow-xl active:scale-98 transition-all duration-200"
                >
                    <Icon name="arrowRight" size={18} color="white" />
                    <span className="ml-[0.4rem] text-[1.3rem] font-bold">{t('reader.nextChapter')}</span>
                </Link>
                <button onClick={handleDownload} className="flex-1 flex items-center justify-center h-[5.2rem] bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 rounded-[1.2rem] shadow-lg hover:shadow-xl active:scale-98 transition-all duration-200">
                    <Icon name="download" size={18} color="#374151" />
                    <span className="ml-[0.4rem] text-[1.3rem] font-bold">{t('novel.download')}</span>
                </button>
            </div>
        </div>
    );
}

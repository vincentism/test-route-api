'use client';

import { NovelChapterListItem } from '@/types/api';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Icon from '../common/Icon';

interface NovelDetailProps {
    firstChapter: NovelChapterListItem;
    nextUrl: string
}

/**
 * 小说详情组件 - 支持一屏高度限制和渐变背景展开
 */
export default function NovelDetail({ firstChapter, nextUrl }: NovelDetailProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [showGradient, setShowGradient] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);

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
        <div className="bg-white p-[1.6rem] mb-[1rem]">
            <div className="text-[1.6rem] font-bold">
                {firstChapter?.title}
            </div>

            <div className="relative mt-[1rem]">
                <div
                    ref={contentRef}
                    className={`whitespace-pre-line w-full text-[1.6rem] text-[#666] transition-all duration-300 ${isExpanded ? '' : 'max-h-[80vh] overflow-hidden'
                        }`}
                >
                    <span>{firstChapter.content}</span>
                </div>

                {/* 渐变背景和展开按钮 */}
                {showGradient && !isExpanded && (
                    <div className="absolute bottom-0 left-0 right-0 h-[6rem] bg-gradient-to-t from-white to-transparent flex items-end justify-center pb-[1rem]">
                        <div
                            className="flex items-center justify-center bg-white rounded-full w-[4rem] h-[4rem] shadow-lg cursor-pointer hover:shadow-xl transition-shadow duration-300"
                            onClick={toggleExpanded}
                        >
                            <Icon
                                name="arrowDown"
                                size={16}
                                color="#666"
                                className="transition-transform duration-300"
                            />
                        </div>
                    </div>
                )}

                {/* 收起按钮 - 只在展开状态下显示 */}
                {isExpanded && (
                    <div className="text-center mt-[1rem]">
                        <div
                            className="inline-flex items-center justify-center bg-gray-100 rounded-full w-[4rem] h-[4rem] cursor-pointer hover:bg-gray-200 transition-colors duration-300"
                            onClick={toggleExpanded}
                        >
                            <Icon
                                name="arrowDown"
                                size={16}
                                color="#666"
                                className="rotate-180 transition-transform duration-300"
                            />
                        </div>
                    </div>
                )}
            </div>

            <div className='h-[5rem] bg-white  border-[#eee] flex items-center mt-[2rem] space-x-[1.6rem]'>
                <Link href={nextUrl} className='flex-1 flex items-center justify-center border border-[#eee] text-[var(--color-primary)] h-full rounded-[0.3rem]'>
                    <span className='text-[1.5rem] font-bold'>Next Chapter</span>
                </Link>
                <div className='flex-1 flex items-center justify-center text-black h-full border border-[#eee] rounded-[0.3rem]'>
                    <span className='text-[1.5rem] font-bold'>Download</span>
                </div>
            </div>
        </div>
    );
}

'use client';

import { NovelItem } from '@/types/api';
import { useState } from 'react';
import Icon from '../common/Icon';

interface NovelIntroductionProps {
    novel: NovelItem;
}

/**
 * 小说简介组件 - 支持展开/收起交互
 */
export default function NovelIntroduction({ novel }: NovelIntroductionProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    const toggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <div className="bg-white p-[1.6rem] mb-[1rem]">
            <div className="mb-[1rem] whitespace-nowrap overflow-x-auto">
                {novel.tagList.map((tag) => (
                    <div
                        key={tag.id}
                        className="text-[1.4rem] text-[var(--color-primary)] inline-block bg-[#FEECF5] mr-[1rem] px-[1rem] rounded-full mb-[0.5rem] h-[3rem] leading-[3rem]"
                    >
                        {tag.name}
                    </div>
                ))}
            </div>

            <h2 className="text-black text-[1.6rem] font-bold">Introduction</h2>

            <div className="relative">
                <p
                    className={`text-[1.6rem] leading-[2.1rem] text-gray-600 transition-all duration-300 ${isExpanded ? '' : 'line-clamp-3'
                        }`}
                >
                    {novel.summary}
                </p>

                {/* 展开/收起按钮 */}
                <div
                    className="h-[2.1rem] leading-[2.1rem] text-right cursor-pointer"
                    onClick={toggleExpanded}
                >
                    <Icon
                        name="arrowDown"
                        size={13}
                        color="#999"
                        className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                    />
                </div>
            </div>
        </div>
    );
}

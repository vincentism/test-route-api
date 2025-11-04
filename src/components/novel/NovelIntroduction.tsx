'use client';

import { NovelItem } from '@/types/api';
import { useState } from 'react';
import Icon from '../common/Icon';
import { Dictionary } from '@/lib/dictionaries';
import { useTranslation } from '@/hooks/useTranslation';

interface NovelIntroductionProps {
    novel: NovelItem;
    dictionary?: Dictionary;
}

/**
 * 小说简介组件 - 支持展开/收起交互
 */
export default function NovelIntroduction({ novel, dictionary }: NovelIntroductionProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const { t } = useTranslation({ dictionary });
    const toggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <div className="px-[1.6rem] py-[2rem]">
            {/* 标签区域 - 优化设计 */}
            <div className="mb-[2rem] overflow-x-auto scrollbar-hide">
                <div className="flex space-x-[1rem] pb-[0.4rem]">
                    {novel.tagList.map((tag) => (
                        <div
                            key={tag.id}
                            className="flex-shrink-0 text-[1.3rem] text-[var(--color-primary)] bg-gradient-to-r from-pink-50 to-purple-50 px-[1.2rem] py-[0.6rem] rounded-full border border-pink-100 shadow-sm hover:shadow-md transition-all duration-200"
                        >
                            {tag.name}
                        </div>
                    ))}
                </div>
            </div>

            <h2 className="text-gray-900 text-[1.8rem] font-bold mb-[1.6rem] flex items-center">
                <div className="w-[0.4rem] h-[1.8rem] bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full mr-[1rem]"></div>
                {t('novel.introduction')}
            </h2>

            <div className="relative">
                <p
                    className={`whitespace-pre-line text-[1.6rem] leading-[2.4rem] text-gray-700 transition-all duration-300 ${
                        isExpanded ? '' : 'line-clamp-3'
                    }`}
                >
                    {novel.summary}
                </p>

                {/* 渐变背景和展开按钮 - 未展开时显示 */}
                {!isExpanded && (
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
                    <div className="flex justify-center mt-[1.6rem]">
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

            {/* 隐藏滚动条的样式 */}
            <style jsx>{`
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
}

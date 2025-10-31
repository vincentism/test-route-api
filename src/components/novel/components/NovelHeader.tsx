'use client';

import { NovelChapterListItem, NovelItem } from "@/types/api";
import Link from 'next/link';
import Icon from '../../common/Icon';
import ImageWithFallback from '../../common/ImageWithFallback';

interface NovelHeaderProps {
    novel: NovelItem;
    chapters: NovelChapterListItem[];
    locale: string;
    novelId: string;
}

export default function NovelHeader({ novel, chapters, locale, novelId }: NovelHeaderProps) {
    // 格式化更新时间
    const formatUpdateTime = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // 获取小说状态文本
    const getStatusText = (status?: number) => {
        return status === 1 ? 'Completed' : 'Ongoing';
    };

    // 获取状态颜色
    const getStatusColor = (status?: number) => {
        return status === 1 ? 'text-emerald-600' : 'text-blue-600';
    };

    // 获取状态背景色
    const getStatusBgColor = (status?: number) => {
        return status === 1 ? 'bg-emerald-50' : 'bg-blue-50';
    };

    return (
        <>
            {/* 顶部导航面包屑 */}
            <div className="bg-gray-50  border-gray-200">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <nav className="flex items-center space-x-2 text-sm text-gray-600">
                        <Link href={`/${locale}`} className="hover:text-pink-600 transition-colors">
                            Home
                        </Link>
                        <Icon name="arrowRight" size={14} color="#9CA3AF" />
                        <span className="text-gray-900 font-medium">{novel.tagList[0]?.name || 'Novel'}</span>
                        <Icon name="arrowRight" size={14} color="#9CA3AF" />
                        <span className="text-gray-900 font-medium truncate max-w-xs">{novel.title}</span>
                    </nav>
                </div>
            </div>

            {/* 小说封面和基本信息 */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 max-w-7xl mx-auto">
                <div className="flex gap-8">
                    {/* 封面区域 */}
                    <div className="flex-shrink-0">
                        <div className="w-64 h-80 bg-gray-100 rounded-xl shadow-lg overflow-hidden group">
                            <ImageWithFallback
                                width={256}
                                height={320}
                                src={novel.cover}
                                alt={novel.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                    </div>

                    {/* 基本信息区域 */}
                    <div className="flex-1 min-w-0">
                        {/* 标题和作者 */}
                        <div className="mb-6">
                            <h1 className="text-4xl font-bold text-gray-900 mb-3 leading-tight">
                                {novel.title}
                            </h1>
                            <p className="text-xl text-gray-600 mb-4">By {novel.author}</p>

                            {/* 基本信息标签 */}
                            <div className="flex items-center gap-4 mb-6">
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
                                    <span className="text-sm font-medium text-gray-700">{novel.lang.toUpperCase()}</span>
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
                                    <span className="text-sm font-medium text-gray-700">{novel.grade}+</span>
                                </div>
                                <div className={`px-3 py-1.5 rounded-lg text-sm font-medium ${getStatusColor(novel.novelStatus)} ${getStatusBgColor(novel.novelStatus)}`}>
                                    {getStatusText(novel.novelStatus)}
                                </div>
                                <div className="text-sm text-gray-500">
                                    Last Updated: {formatUpdateTime(novel.lastChapterUpdateTime)}
                                </div>
                            </div>

                            {/* 评分和统计 */}
                            <div className="flex items-center gap-8 mb-6">
                                <div className="flex items-center gap-2">
                                    <div className="text-3xl font-bold text-yellow-500">9.7</div>
                                    <div className="flex">
                                        {[...Array(5)].map((_, i) => (
                                            <Icon key={i} name="star" size={20} color="#FCD34D" />
                                        ))}
                                    </div>
                                    <div className="text-sm text-gray-600 ml-2">
                                        <div>430 ratings</div>
                                        <div>430 reviews</div>
                                    </div>
                                </div>
                                <div className="text-sm text-gray-600">
                                    <div className="font-semibold text-lg">{chapters.length} Chapters</div>
                                    <div>2.4M views</div>
                                </div>
                            </div>

                            {/* 标签列表 */}
                            <div className="flex flex-wrap gap-2 mb-6">
                                {novel.tagList.map((tag) => (
                                    <span
                                        key={tag.name}
                                        className="px-3 py-1.5 bg-pink-50 text-pink-700 rounded-lg text-sm font-medium hover:bg-pink-100 transition-colors"
                                    >
                                        {tag.name}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* 操作按钮 */}
                        <div className="flex gap-4 mb-6">
                            <Link
                                href={`/${locale}/novel/${novelId}/${chapters[0]?.title.replaceAll(' ', '-')}_${chapters[0]?.id}`}
                                className="bg-[var(--color-primary)] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[var(--color-primary-light)] transition-all duration-200 shadow-sm hover:shadow-md flex items-center gap-2"
                            >
                                <Icon name="book" size={18} />
                                Read
                            </Link>
                            <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:border-[var(--color-primary)] hover:bg-gray-50 transition-all duration-200 flex items-center gap-2">
                                <Icon name="heart" size={18} />
                                Add to library
                            </button>
                            <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:border-[var(--color-primary)] hover:bg-gray-50 transition-all duration-200 flex items-center gap-2">
                                <Icon name="download" size={18} />
                                Download
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

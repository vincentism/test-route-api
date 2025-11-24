'use client';

import { NovelChapterListItem, NovelItem } from "@/types/api";
import { Dictionary } from '@/lib/dictionaries';
import { useTranslation } from '@/hooks/useTranslation';
import { formatDate } from '@/lib/date-formatter';
import Link from 'next/link';
import Icon from '../../common/Icon';
import ImageWithFallback from '../../common/ImageWithFallback';
import { triggerAppDownloadExpand, formatRoutePath, replaceChapterTitle } from "@/lib/util";
import CompactShareButtons from './CompactShareButtons';
import { SeoPageType } from "@/lib/app-config";

interface NovelHeaderProps {
    novel: NovelItem;
    chapters: NovelChapterListItem[];
    locale: string;
    novelId: string;
    dictionary?: Dictionary;
}

export default function NovelHeader({ novel, chapters, locale, novelId, dictionary }: NovelHeaderProps) {
    const { t } = useTranslation({ dictionary });

    // 格式化更新时间 - 使用多语言格式化
    const formatUpdateTime = (timestamp: number) => {
        return formatDate(timestamp, locale);
    };

    // 获取小说状态文本 - 使用多语言
    const getStatusText = (status?: number) => {
        return status === 1 ? t('novel.status.completed') : t('novel.status.ongoing');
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
                        <Link href={`/${locale}`} className="hover:text-[var(--color-primary)] transition-colors">
                            {t('navigation.home')}
                        </Link>
                        <Icon name="arrowRight" size={14} color="#9CA3AF" />
                        <span className="text-gray-900 font-medium">{novel.tagList[0]?.name || t('novel.title')}</span>
                        <Icon name="arrowRight" size={14} color="#9CA3AF" />
                        <span className="text-gray-900 font-medium truncate max-w-xs">{novel.title}</span>
                    </nav>
                </div>
            </div>

            {/* 小说封面和基本信息 */}
            <div className="max-w-7xl mx-auto px-6 mb-6">
                <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex gap-6">
                    {/* 封面区域 */}
                    <div className="flex-shrink-0">
                        <div className="w-48 h-64 bg-gray-100 rounded-xl shadow-lg overflow-hidden group">
                            <ImageWithFallback
                                width={192}
                                height={256}
                                src={novel.cover}
                                alt={novel.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                    </div>

                    {/* 基本信息区域 */}
                    <div className="flex-1 min-w-0">
                        {/* 标题和作者 */}
                        <div className="mb-4">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2 leading-tight">
                                {novel.title}
                            </h1>
                            <p className="text-lg text-gray-600 mb-3">{t('novel.author')}: {novel.author}</p>

                            {/* 基本信息标签 */}
                            <div className="flex items-center gap-4 mb-4">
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
                                    {t('novel.lastUpdated')}: {formatUpdateTime(novel.lastChapterUpdateTime)}
                                </div>
                            </div>

                            {/* 统计信息 */}
                            <div className="flex items-center gap-8 mb-4">
                                <div className="text-sm text-gray-600">
                                    <div className="font-semibold text-lg">{novel.lastChapterNum} {t('novel.chapters')}</div>
                                    {novel.wordCount && (
                                        <div>{novel.wordCount} {t('novel.words')}</div>
                                    )}
                                </div>
                            </div>

                            {/* 标签列表 */}
                            <div className="flex flex-wrap gap-2 mb-4">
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

                        {/* 操作按钮和分享 */}
                        <div className="flex items-center justify-between">
                            <div className="flex gap-4">
                                <Link
                                    href={`/${locale}/novel/${novelId}/${formatRoutePath(replaceChapterTitle(chapters[0], locale), chapters[0]?.id || '', SeoPageType.CHAPTER_DETAIL)}`}
                                    className="bg-[var(--color-primary)] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[var(--color-primary-light)] transition-all duration-200 shadow-sm hover:shadow-md flex items-center gap-2"
                                >
                                    <Icon name="book" size={18} />
                                    {t('novel.read')}
                                </Link>
                                <button onClick={() => triggerAppDownloadExpand()} className="cursor-pointer border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:border-[var(--color-primary)] hover:bg-gray-50 transition-all duration-200 flex items-center gap-2">
                                    <Icon name="download" size={18}  />
                                    {t('novel.download')}
                                </button>
                            </div>
                            
                            {/* 分享按钮 */}
                            <div className="bg-gray-50/80 backdrop-blur-sm rounded-xl border border-gray-200/60 px-4 py-2">
                                <CompactShareButtons
                                    shareUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/${locale}/novel/${novelId}`}
                                    shareText={`${novel.title} by ${novel.author}`}
                                />
                            </div>
                        </div>
                    </div>
                </div>
                </div>
            </div>
        </>
    );
}

"use client";
import DrawerHeader from '@/components/common/DrawerHeader';
import Icon from '@/components/common/Icon';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { RelatedNovelList } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import { useTranslation } from '@/hooks/useTranslation';
import Link from 'next/link';
import { formatRoutePath } from '@/lib/util';
import { SeoPageType } from '@/lib/app-config';

interface RelatedNovelsDrawerProps {
    open: boolean;
    onClose: () => void;
    relatedNovels: RelatedNovelList[];
    locale: string;
    dictionary?: Dictionary;
}

/**
 * 相关推荐抽屉组件
 */
export default function RelatedNovelsDrawer({ open, onClose, relatedNovels, locale, dictionary }: RelatedNovelsDrawerProps) {
    const { t } = useTranslation({ dictionary });
    // 格式化数字
    const formatNumber = (num: number) => {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    };

    // 生成随机评分
    const getRandomRating = () => {
        return 4.9;
        // return (Math.random() * 2 + 3).toFixed(1);
    };

    // 生成随机阅读量
    const getRandomViews = () => {
        return 120000;
        // return Math.floor(Math.random() * 1000000) + 10000;
    };

    return (
        <>
            <div
                className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />
            <div
                className={`fixed top-0 right-0 bottom-0 z-50 w-96 bg-gradient-to-br from-slate-50 via-white to-slate-50 shadow-2xl transition-transform duration-300 ease-out ${open ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}
            >
                <DrawerHeader title={t('reader.relatedNovels')} onClose={onClose} />

                <div className="h-[calc(100%-56px)] overflow-y-auto custom-scrollbar">
                    <div className="p-6 h-full">
                        {/* 头部信息 */}
                        <div className="mb-6 p-6 bg-gradient-to-r from-[var(--color-primary)]/10 via-white to-[var(--color-primary-light)]/10 rounded-xl border border-slate-200/60 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-[var(--color-primary)]/10 rounded-xl flex items-center justify-center">
                                    <Icon name="heart" size={24} color="var(--color-primary)" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                        <div className="w-1 h-5 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                                        {t('reader.youMayAlsoLike')}
                                    </h3>
                                    <p className="text-sm text-slate-600 mt-1 ml-3">{t('reader.discoverMore')}</p>
                                </div>
                            </div>
                        </div>

                        {/* 推荐小说列表 */}
                        <div className="space-y-4 pb-4 overflow-y-auto custom-scrollbar">
                            {relatedNovels.slice(0, 8).map((novel, index) => (
                                <article key={novel.id} className="group">
                                    <Link
                                        href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id, SeoPageType.NOVEL_DETAIL)}`}
                                        className="block"
                                        style={{
                                            animationDelay: `${index * 120}ms`,
                                            animation: 'fadeInUp 0.5s ease-out forwards'
                                        }}
                                    >
                                        <div className="relative flex gap-4 p-5 bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 hover:border-[var(--color-primary)]/40 hover:bg-gradient-to-br hover:from-white hover:to-[var(--color-primary)]/5 hover:shadow-md hover:shadow-[var(--color-primary)]/10 hover:-translate-y-0.5 transition-all duration-300 ease-out">
                                            {/* 封面 */}
                                            <div className="w-16 h-20 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0">
                                                <ImageWithFallback
                                                    width={64}
                                                    height={96}
                                                    src={novel.cover}
                                                    alt={novel.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                            </div>

                                            {/* 内容 */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between mb-2">
                                                    <h4 className="font-semibold text-slate-900 group-hover:text-[var(--color-primary-dark)] transition-colors line-clamp-2 text-sm leading-tight">
                                                        {novel.title}
                                                    </h4>
                                                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                                                        <Icon name="heart" size={12} className="text-[var(--color-primary)] opacity-60" />
                                                        <span className="text-xs text-slate-500">{getRandomRating()}</span>
                                                    </div>
                                                </div>

                                                <p className="text-xs text-slate-600 mb-3 line-clamp-2 leading-relaxed">
                                                    {novel.summary || novel.title}
                                                </p>

                                                <div className="flex items-center justify-between text-xs text-slate-500">
                                                    <div className="flex items-center gap-3">
                                                        <span className="flex items-center gap-1">
                                                            <Icon name="read" size={10} className="opacity-60" />
                                                            <span>{formatNumber(getRandomViews())}</span>
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Icon name="clock" size={10} className="opacity-60" />
                                                            <span>2h ago</span>
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        {/* 标签 */}
                                                        {novel.tagList && novel.tagList.length > 0 && (
                                                            <span className="px-2 py-1 bg-[var(--color-primary)]/10 text-[var(--color-primary-dark)] rounded-full text-xs font-medium">
                                                                {novel.tagList[0]?.name || 'Romance'}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                
                                                {/* 悬浮时显示的装饰线 */}
                                                <div className="w-0 h-0.5 bg-[var(--color-primary)] rounded-full mt-3 transition-all duration-300 group-hover:w-16"></div>
                                            </div>
                                            
                                            {/* 悬浮时的箭头图标 */}
                                            <div className="absolute bottom-4 right-4 w-5 h-5 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-1 group-hover:translate-x-0 shadow-sm">
                                                <svg className="w-2.5 h-2.5 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </Link>
                                </article>
                            ))}
                        </div>

                        {/* 底部操作 */}
                        {/* <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="space-y-3">
                    <button className="w-full py-3 px-4 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors duration-200 flex items-center justify-center gap-2 button-hover-lift">
                        <Icon name="heart" size={16} />
                        View All Recommendations
                    </button>

                    <div className="grid grid-cols-2 gap-3">
                        <button className="py-2 px-4 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-200 text-sm">
                            <Icon name="settings" size={14} className="inline mr-1" />
                            Customize
                        </button>
                        <button className="py-2 px-4 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-200 text-sm">
                            <Icon name="read" size={14} className="inline mr-1" />
                            Reading List
                        </button>
                    </div>
                </div>
            </div> */}

                        {/* 推荐标签 */}
                        {/* <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Popular Tags</h4>
                <div className="flex flex-wrap gap-2">
                    {['Romance', 'Fantasy', 'Drama', 'Action', 'Mystery', 'Comedy'].map((tag) => (
                        <span
                            key={tag}
                            className="px-3 py-1 bg-white border border-gray-200 text-gray-600 rounded-full text-xs hover:border-pink-300 hover:text-pink-600 transition-colors duration-200 cursor-pointer"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>
            </div> */}
                    </div>
                </div>
            </div>
        </>
    );
}

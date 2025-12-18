'use client';

import { RelatedNovelList } from "@/types/api";
import Link from 'next/link';
import ImageWithFallback from '../../common/ImageWithFallback';
import { Dictionary } from "@/lib/dictionaries";
import { useTranslation } from "@/hooks/useTranslation";
import { formatRoutePath } from "@/lib/util";

interface RelatedNovelsProps {
    relatedNovels: RelatedNovelList[];
    locale: string;
    dictionary?: Dictionary;
}

export default function RelatedNovels({ relatedNovels, locale, dictionary }: RelatedNovelsProps) {
    const { t } = useTranslation({ dictionary });
    
    if (!relatedNovels || relatedNovels.length === 0) return null;

    return (
        <section 
            className="bg-gradient-to-br from-white to-gray-50/50 rounded-2xl border border-gray-200/60 p-8 shadow-lg shadow-gray-100/50 backdrop-blur-sm"
            aria-labelledby="related-novels-heading"
        >
            {/* 标题区域 - 增强视觉层次 */}
            <header className="mb-8">
                <h2 
                    id="related-novels-heading"
                    className="text-2xl font-bold text-gray-900 flex items-center gap-3 relative"
                >
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-6 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full shadow-sm"></div>
                        <div className="w-1 h-4 bg-gradient-to-b from-[var(--color-primary-light)] to-[var(--color-primary-dark)] rounded-full opacity-60"></div>
                    </div>
                    <span className="bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                        {t('reader.youMayAlsoLike')}
                    </span>
                    <div className="absolute -bottom-2 left-8 w-12 h-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full opacity-60"></div>
                </h2>
                <p className="text-gray-600 text-sm mt-2 ml-8">
                    {t('reader.discoverMoreContent')}
                </p>
            </header>

            {/* 小说网格 - SEO 友好的 ul/li/a 结构 */}
            <nav aria-label="Related novels">
                <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {relatedNovels.slice(0, 6).map((novel) => (
                        <li key={novel.id} className="group h-full list-none">
                            <Link
                                href={`/${locale}/novel/${formatRoutePath(novel.title, novel.id)}`}
                                className="block relative h-full"
                                aria-label={`${t('novel.read')}: ${novel.title}`}
                                title={novel.title}
                            >
                                {/* 卡片容器 - 增强阴影和动画效果 */}
                                <div className="relative bg-white rounded-xl p-4 transition-all duration-300 ease-out hover:shadow-xl hover:shadow-purple-100/50 hover:-translate-y-2 border border-gray-100 hover:border-purple-200/50 group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-purple-50/30 h-full flex flex-col">
                                    
                                    {/* 封面图片容器 - 改进尺寸和效果 */}
                                    <div className="relative w-full aspect-[3/4] bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg overflow-hidden shadow-md mb-4 group-hover:shadow-lg transition-shadow duration-300">
                                        <ImageWithFallback
                                            width={120}
                                            height={160}
                                            src={novel.cover}
                                            alt={`${novel.title} - ${t('novel.title')}`}
                                            className="w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-110 group-hover:brightness-105"
                                        />
                                        
                                        {/* 悬浮渐变遮罩 */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                        
                                        {/* 悬浮时的装饰元素 */}
                                        <div className="absolute top-2 right-2 w-6 h-6 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                                            <svg className="w-3 h-3 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </div>

                                    {/* 标题区域 - 改进排版和动画 */}
                                    <div className="text-center space-y-1 flex-1 flex flex-col justify-center">
                                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 transition-colors duration-200 group-hover:text-purple-700 h-[2.3rem] flex items-center justify-center leading-[1.2]">
                                            {novel.title}
                                        </h3>
                                        
                                        {/* 悬浮时显示的装饰线 */}
                                        <div className="w-0 h-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full mx-auto transition-all duration-300 group-hover:w-8"></div>
                                    </div>

                                    {/* 卡片边框光效 */}
                                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-600/0 via-purple-600/0 to-pink-600/0 group-hover:from-purple-600/10 group-hover:via-transparent group-hover:to-pink-600/10 transition-all duration-500 pointer-events-none"></div>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* 底部装饰 */}
            <div className="mt-8 flex justify-center">
                <div className="w-16 h-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent rounded-full"></div>
            </div>
        </section>
    );
}

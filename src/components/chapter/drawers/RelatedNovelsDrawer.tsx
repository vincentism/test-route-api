"use client";
import DrawerHeader from '@/components/common/DrawerHeader';
import Icon from '@/components/common/Icon';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { RelatedNovelList } from '@/types/api';
import Link from 'next/link';

interface RelatedNovelsDrawerProps {
    open: boolean;
    onClose: () => void;
    relatedNovels: RelatedNovelList[];
    locale: string;
}

/**
 * 相关推荐抽屉组件
 */
export default function RelatedNovelsDrawer({ open, onClose, relatedNovels, locale }: RelatedNovelsDrawerProps) {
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
                className={`fixed top-0 right-0 bottom-0 z-50 w-96 bg-[#FEF3E7] shadow-xl transition-transform duration-200 ${open ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}
            >
                <DrawerHeader title="Related Novels" onClose={onClose} />

                <div className="h-[calc(100%-56px)] overflow-y-auto custom-scrollbar">
                    <div className="p-4 h-full">
                        {/* 头部信息 */}
                        <div className="mb-6 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                                    <Icon name="heart" size={24} color="#ec4899" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">You May Also Like</h3>
                                    <p className="text-sm text-gray-600">Discover more amazing stories</p>
                                </div>
                            </div>
                        </div>

                        {/* 推荐小说列表 */}
                        <div className="space-y-4 pb-4 overflow-y-auto custom-scrollbar">
                            {relatedNovels.slice(0, 8).map((novel, index) => (
                                <Link
                                    key={novel.id}
                                    href={`/${locale}/novel/${novel.code}_${novel.id}`}
                                    className="block group card-hover-scale"
                                    style={{
                                        animationDelay: `${index * 100}ms`,
                                        animation: 'fadeInUp 0.4s ease-out forwards'
                                    }}
                                >
                                    <div className="flex gap-4 p-4 rounded-lg border border-gray-200 hover:border-pink-300 hover:bg-pink-50 transition-all duration-200">
                                        {/* 封面 */}
                                        <div className="w-16 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                            <ImageWithFallback
                                                width={64}
                                                height={96}
                                                src={novel.cover}
                                                alt={novel.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>

                                        {/* 内容 */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between mb-2">
                                                <h4 className="font-semibold text-gray-900 group-hover:text-pink-600 transition-colors line-clamp-2 text-sm">
                                                    {novel.title}
                                                </h4>
                                                <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                                                    <Icon name="heart" size={14} className="text-pink-400" />
                                                    <span className="text-xs text-gray-500">{getRandomRating()}</span>
                                                </div>
                                            </div>

                                            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                                                A captivating story that will keep you hooked from start to finish...
                                            </p>

                                            <div className="flex items-center justify-between text-xs text-gray-500">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex items-center gap-1">
                                                        <Icon name="read" size={12} />
                                                        {formatNumber(getRandomViews())} views
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Icon name="clock" size={12} />
                                                        {300} chapters
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <span className="px-2 py-1 bg-pink-100 text-pink-600 rounded-full text-xs font-medium">
                                                        Romance
                                                    </span>
                                                </div>
                                            </div>

                                            {/* 进度条（模拟阅读进度） */}
                                            <div className="mt-3">
                                                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                                                    <span>Reading Progress</span>
                                                    <span>80%</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-1.5">
                                                    <div
                                                        className="bg-pink-500 h-1.5 rounded-full transition-all duration-300"
                                                        style={{ width: `50%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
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

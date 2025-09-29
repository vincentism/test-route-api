'use client';

import { RelatedNovelList } from "@/types/api";
import Link from 'next/link';
import ImageWithFallback from '../../common/ImageWithFallback';

interface RelatedNovelsProps {
    relatedNovels: RelatedNovelList[];
    locale: string;
}

export default function RelatedNovels({ relatedNovels, locale }: RelatedNovelsProps) {
    if (!relatedNovels || relatedNovels.length === 0) return null;

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-900 flex items-center gap-2">
                <div className="w-1 h-5 bg-purple-600 rounded-full"></div>
                You may also like
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {relatedNovels.slice(0, 6).map((novel) => (
                    <Link
                        key={novel.id}
                        href={`/${locale}/novel/${novel.id}`}
                        className="group flex flex-col items-center hover:bg-gray-50 p-3 rounded-lg transition-all duration-200"
                    >
                        <div className="w-20 h-28 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden shadow-sm mb-3">
                            <ImageWithFallback
                                width={80}
                                height={112}
                                src={novel.cover}
                                alt={novel.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                        </div>
                        <div className="text-center">
                            <h4 className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-pink-600 transition-colors mb-1">
                                {novel.title}
                            </h4>
                            <p className="text-xs text-gray-500 mb-1">Author Name</p>
                            <p className="text-xs text-gray-400">1.2M views</p>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

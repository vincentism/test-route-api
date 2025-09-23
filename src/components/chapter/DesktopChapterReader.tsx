import { NovelChapterListItem, NovelItem } from '@/types/api';
import Link from 'next/link';
import Icon from '../common/Icon';

interface DesktopChapterReaderProps {
    novel: NovelItem;
    chapter: NovelChapterListItem;
    locale: string;
    novelId: string;
    chapterId: string;
}

/**
 * PC端章节阅读器
 */
export default function DesktopChapterReader({
    novel,
    chapter,
    locale,
    novelId,
    chapterId
}: DesktopChapterReaderProps) {
    return (
        <div className="min-h-screen bg-white">
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* 章节导航栏 */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4">
                            <Link
                                href={`/${locale}/novel/${novelId}`}
                                className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                                ← 返回小说详情
                            </Link>
                            <div className="text-gray-500">|</div>
                            <h1 className="text-xl font-semibold text-gray-900">
                                {novel.title}
                            </h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                                <Icon name="bookmark" size={20} color="currentColor" />
                            </button>
                            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                                <Icon name="share" size={20} color="currentColor" />
                            </button>
                            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                                <Icon name="settings" size={20} color="currentColor" />
                            </button>
                        </div>
                    </div>

                    {/* 章节标题和导航 */}
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900">
                            {chapter.title}
                        </h2>
                        <div className="flex items-center space-x-2">
                            <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg">
                                上一章
                            </button>
                            <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg">
                                下一章
                            </button>
                        </div>
                    </div>
                </div>

                {/* 章节内容 */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
                    <div className="prose prose-lg max-w-none">
                        <div className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                            {chapter.content || '章节内容加载中...'}
                        </div>
                    </div>
                </div>

                {/* 章节操作栏 */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <button className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg">
                                <Icon name="bookmark" size={16} color="currentColor" />
                                <span>收藏本章</span>
                            </button>
                            <button className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg">
                                <Icon name="share" size={16} color="currentColor" />
                                <span>分享</span>
                            </button>
                            <button className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg">
                                <Icon name="download" size={16} color="currentColor" />
                                <span>下载</span>
                            </button>
                        </div>

                        <div className="flex items-center space-x-2">
                            <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg">
                                上一章
                            </button>
                            <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg">
                                下一章
                            </button>
                        </div>
                    </div>
                </div>

                {/* 相关推荐 */}
                <div className="mt-8">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">相关推荐</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {novel.relatedNovelList?.slice(0, 3).map((relatedNovel) => (
                                <Link
                                    key={relatedNovel.id}
                                    href={`/${locale}/novel/${relatedNovel.code}_${relatedNovel.id}`}
                                    className="flex space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                                >
                                    <div className="w-12 h-16 bg-gray-200 rounded flex-shrink-0">
                                        <div className="w-full h-full bg-gray-300 rounded"></div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-medium text-gray-900 line-clamp-2">
                                            {relatedNovel.title}
                                        </h4>
                                        <p className="text-xs text-gray-500 mt-1">作者名称</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

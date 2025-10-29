"use client";
import DrawerHeader from '@/components/common/DrawerHeader';
import Icon from '@/components/common/Icon';
import { NovelChapterListData, NovelChapterListItem } from '@/types/api';
import Link from 'next/link';

interface Props {
    open: boolean;
    onClose: () => void;
    chapterList: NovelChapterListData;
    currentChapterId: string;
    locale: string;
    novelId: string;
}

// Mobile-only drawer from right, not reusing PC Drawer
export default function MobileCatalogDrawer({ open, onClose, chapterList, currentChapterId, locale, novelId }: Props) {
    return (
        <>
            <div
                className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />
            <div
                className={`fixed top-0 right-0 bottom-0 z-50 w-96 bg-[#FEF3E7] shadow-xl transition-transform duration-200 ${open ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}
            >
                <DrawerHeader title="Chapter List" onClose={onClose} />

                <div className="h-[calc(100%-56px)]">
                    <div className="p-4 h-full flex flex-col">
                        {/* 章节列表 */}
                        <div className='flex-1 relative'>
                            <div className="space-y-2 overflow-y-auto custom-scrollbar absolute top-0 right-0 left-0 bottom-0">
                                {/* 章节统计信息 */}
                                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">Total Chapters</h3>
                                            <p className="text-sm text-gray-600">{chapterList.list.length} chapters available</p>
                                        </div>
                                        <div className="w-12 h-12  flex items-center justify-center">
                                            <Icon name="catalog" size={24} color="#ec4899" />
                                        </div>
                                    </div>
                                </div>

                                {chapterList.list.map((chapter: NovelChapterListItem, index: number) => {
                                    const isCurrentChapter = chapter.id === currentChapterId;

                                    return (
                                        <Link
                                            key={chapter.id}
                                            href={`/${locale}/novel/${novelId}/${chapter.title.replaceAll(' ', '-')}_${chapter.id}`}
                                            className={`block p-4 rounded-lg transition-all duration-200 group card-hover-scale ${isCurrentChapter
                                                ? 'bg-pink-100 border-2 border-pink-300'
                                                : 'bg-white border border-gray-200 hover:border-pink-300 hover:bg-pink-50'
                                                }`}
                                            style={{
                                                animationDelay: `${index * 50}ms`,
                                                animation: 'fadeInUp 0.3s ease-out forwards'
                                            }}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className={`text-sm font-medium ${isCurrentChapter ? 'text-pink-600' : 'text-gray-500'
                                                            }`}>
                                                            Chapter {chapter.chapterNum}
                                                        </span>
                                                        {isCurrentChapter && (
                                                            <span className="px-2 py-1 text-xs font-medium text-pink-600 bg-pink-200 rounded-full">
                                                                Current
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h4 className={`font-medium text-sm mb-2 line-clamp-2 group-hover:text-pink-600 transition-colors ${isCurrentChapter ? 'text-pink-700' : 'text-gray-900'
                                                        }`}>
                                                        {chapter.title}
                                                    </h4>
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <Icon name="clock" size={12} />
                                                            {/* {formatTime(Date.now())} */}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Icon name="read" size={12} />
                                                            2000 views
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="ml-3 flex-shrink-0">
                                                    <Icon
                                                        name="more"
                                                        size={16}
                                                        className={`transition-colors ${isCurrentChapter ? 'text-pink-400' : 'text-gray-400 group-hover:text-pink-500'
                                                            }`}
                                                    />
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>


                        {/* 底部操作 */}
                        <div className="mt-6 pt-6 border-t border-gray-200 min-h-8">
                            <div className="flex gap-3">
                                <button
                                    className="flex-1 py-3 px-4 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors duration-200 button-hover-lift leading-1 flex items-center justify-center"
                                    onClick={(e) => {
                                        e.currentTarget.style.animation = 'buttonClick 0.2s ease-out';
                                        setTimeout(() => {
                                            e.currentTarget.style.animation = '';
                                        }, 200);
                                    }}
                                >
                                    <Icon name="download" size={16} className="inline mr-2" />
                                    Download APP
                                </button>
                                <button
                                    className="py-3 px-4 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-200 button-hover-lift leading-1 flex items-center justify-center"
                                    onClick={(e) => {
                                        e.currentTarget.style.animation = 'buttonClick 0.2s ease-out';
                                        setTimeout(() => {
                                            e.currentTarget.style.animation = '';
                                        }, 200);
                                    }}
                                >
                                    <Icon name="settings" size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}



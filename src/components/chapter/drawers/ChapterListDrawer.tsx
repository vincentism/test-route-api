"use client";
import DrawerHeader from '@/components/common/DrawerHeader';
import Icon from '@/components/common/Icon';
import { NovelChapterListData, NovelChapterListItem } from '@/types/api';
import { Dictionary } from '@/lib/dictionaries';
import { useTranslation } from '@/hooks/useTranslation';
import Link from 'next/link';

interface Props {
    open: boolean;
    onClose: () => void;
    chapterList: NovelChapterListData;
    currentChapterId: string;
    locale: string;
    novelId: string;
    dictionary?: Dictionary;
}

// Mobile-only drawer from right, not reusing PC Drawer
export default function MobileCatalogDrawer({ open, onClose, chapterList, currentChapterId, locale, novelId, dictionary }: Props) {
    const { t } = useTranslation({ dictionary });
    return (
        <>
            <div
                className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />
            <div
                className={`fixed top-0 right-0 bottom-0 z-50 w-96 bg-gradient-to-br from-slate-50 via-white to-slate-50 shadow-2xl transition-transform duration-300 ease-out ${open ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}
            >
                <DrawerHeader title={t('reader.chapterList')} onClose={onClose} />

                <div className="h-[calc(100%-56px)]">
                    <div className="p-6 h-full flex flex-col">
                        {/* 章节列表 */}
                        <div className='flex-1 relative'>
                            <div className="space-y-3 overflow-y-auto custom-scrollbar absolute top-0 right-0 left-0 bottom-0">
                                {/* 章节统计信息 */}
                                <div className="mb-6 p-6 bg-gradient-to-r from-[var(--color-primary)]/10 via-white to-[var(--color-primary-light)]/10 rounded-xl border border-slate-200/60 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                                <div className="w-1 h-5 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                                                {t('reader.totalChaptersTitle')}
                                            </h3>
                                            <p className="text-sm text-slate-600 mt-1 ml-3">{chapterList.list.length} {t('reader.chaptersAvailable')}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-[var(--color-primary)]/10 rounded-xl flex items-center justify-center">
                                            <Icon name="catalog" size={24} color="var(--color-primary)" />
                                        </div>
                                    </div>
                                </div>

                                {chapterList.list.map((chapter: NovelChapterListItem, index: number) => {
                                    const isCurrentChapter = chapter.id === currentChapterId;

                                    return (
                                        <article key={chapter.id} className="group">
                                            <Link
                                                href={`/${locale}/novel/${novelId}/${chapter.title.replaceAll(' ', '-').replaceAll('?', '-').replaceAll('&', '-')}_${chapter.id}`}
                                                className={`block relative p-5 rounded-xl transition-all duration-300 ease-out group ${isCurrentChapter
                                                    ? 'bg-gradient-to-r from-[var(--color-primary)]/15 to-[var(--color-primary-light)]/15 border-2 border-[var(--color-primary)]/40 shadow-md shadow-[var(--color-primary)]/10'
                                                    : 'bg-white/95 backdrop-blur-sm border border-slate-200/60 hover:border-[var(--color-primary)]/40 hover:bg-gradient-to-br hover:from-white hover:to-[var(--color-primary)]/5 hover:shadow-md hover:shadow-[var(--color-primary)]/10 hover:-translate-y-0.5'
                                                    }`}
                                                style={{
                                                    animationDelay: `${index * 80}ms`,
                                                    animation: 'fadeInUp 0.4s ease-out forwards'
                                                }}
                                                aria-label={`${t('novel.readChapter')} ${chapter.chapterNum}: ${chapter.title}`}
                                            >
                                                {/* 章节编号装饰 */}
                                                <div className={`absolute top-4 right-4 w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                                                    isCurrentChapter 
                                                        ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary-dark)]'
                                                        : 'bg-slate-100 text-slate-600 group-hover:bg-[var(--color-primary)]/10 group-hover:text-[var(--color-primary)]'
                                                }`}>
                                                    {chapter.chapterNum}
                                                </div>
                                                
                                                <div className="pr-10">
                                                    {/* 章节标签 */}
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className={`text-xs font-medium ${isCurrentChapter ? 'text-[var(--color-primary-dark)]' : 'text-slate-500'}`}>
                                                            {t('novel.chapters')} {chapter.chapterNum}
                                                        </span>
                                                        {isCurrentChapter && (
                                                            <span className="px-2 py-1 text-xs font-medium text-[var(--color-primary-dark)] bg-[var(--color-primary)]/20 rounded-full">
                                                                {t('reader.currentChapter')}
                                                            </span>
                                                        )}
                                                    </div>
                                                    
                                                    {/* 章节标题 */}
                                                    <h4 className={`font-semibold text-sm mb-3 line-clamp-2 leading-tight transition-colors ${
                                                        isCurrentChapter 
                                                            ? 'text-[var(--color-primary-dark)]' 
                                                            : 'text-slate-900 group-hover:text-[var(--color-primary-dark)]'
                                                    }`}>
                                                        {chapter.title}
                                                    </h4>
                                                    
                                                    {/* 元数据 */}
                                                    <div className="flex items-center gap-4 text-xs text-slate-500">
                                                        <span className="flex items-center gap-1">
                                                            <Icon name="clock" size={10} className="opacity-60" />
                                                            <span>2h ago</span>
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Icon name="read" size={10} className="opacity-60" />
                                                            <span>1.2K</span>
                                                        </span>
                                                    </div>
                                                    
                                                    {/* 悬浮时显示的装饰线 */}
                                                    <div className={`h-0.5 rounded-full mt-3 transition-all duration-300 ${
                                                        isCurrentChapter 
                                                            ? 'w-16 bg-[var(--color-primary)]'
                                                            : 'w-0 bg-[var(--color-primary)] group-hover:w-12'
                                                    }`}></div>
                                                </div>
                                                
                                                {/* 悬浮时的箭头图标 */}
                                                <div className={`absolute bottom-4 right-4 w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300 ${
                                                    isCurrentChapter 
                                                        ? 'bg-[var(--color-primary)]/20 opacity-100'
                                                        : 'bg-white/90 shadow-sm opacity-0 group-hover:opacity-100 transform translate-x-1 group-hover:translate-x-0'
                                                }`}>
                                                    <svg className="w-2.5 h-2.5 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                    </svg>
                                                </div>
                                            </Link>
                                        </article>
                                    );
                                })}
                            </div>
                        </div>


                        {/* 底部操作 */}
                        <div className="mt-6 pt-6 border-t border-slate-200/60 bg-gradient-to-r from-slate-50/50 to-white/50 backdrop-blur-sm rounded-t-xl -mx-6 px-6">
                            <div className="flex gap-3">
                                <button
                                    className="group flex-1 py-3 px-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-[var(--color-primary)]/30 hover:scale-105 transition-all duration-300 ease-out flex items-center justify-center"
                                    onClick={(e) => {
                                        e.currentTarget.style.animation = 'buttonClick 0.2s ease-out';
                                        setTimeout(() => {
                                            e.currentTarget.style.animation = '';
                                        }, 200);
                                    }}
                                >
                                    <Icon name="download" size={16} className="inline mr-2" />
                                    <span>{t('reader.downloadApp')}</span>
                                </button>
                                <button
                                    className="group py-3 px-4 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5 hover:text-[var(--color-primary-dark)] hover:scale-105 transition-all duration-300 ease-out flex items-center justify-center"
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



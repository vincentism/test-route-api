'use client';

import { NovelChapterListItem, NovelItem } from '@/types/api';
import Link from 'next/link';
import Icon from '../common/Icon';
import ImageWithFallback from '../common/ImageWithFallback';
import ShareButtons from '../common/ShareButtons';
import NovelDetail from './NovelDetail';
import NovelIntroduction from './NovelIntroduction';
import { useTranslation } from '@/hooks/useTranslation';
import { useAppDownload } from '@/hooks/useAppDownload';

interface MobileNovelDetailProps {
  novel: NovelItem;
  chapters: NovelChapterListItem[];
  locale: string;
  novelId: string;
  firstChapter: NovelChapterListItem;
  dictionary?: any;
}

/**
 * 移动端小说详情页
 * 优化版本：更好的视觉层次、章节限制、转化引导
 */
export default function MobileNovelDetail({ novel, chapters, locale, novelId, firstChapter }: MobileNovelDetailProps) {
  const { t } = useTranslation();
  const { handleDownload } = useAppDownload(novel.code, locale);

  // 只显示前20条章节
  const DISPLAY_CHAPTER_COUNT = 20;
  const displayedChapters = chapters.slice(0, DISPLAY_CHAPTER_COUNT);
  const hasMoreChapters = chapters.length > DISPLAY_CHAPTER_COUNT;

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* 小说封面和基本信息 */}
      <div className="bg-gradient-to-br from-white to-[#FAFBFC] px-[1.6rem] pt-[2.4rem] pb-[2rem] mb-[0.8rem] shadow-sm">
        <div className="flex space-x-[1.6rem]">
          <div className="w-[12rem] h-[18rem] bg-gray-200 rounded-[1.2rem] flex-shrink-0 shadow-lg overflow-hidden">
            <ImageWithFallback
              width={120}
              height={180}
              src={novel.cover}
              alt={novel.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0 pt-[0.8rem]">
            <h1 className="text-[2rem] font-bold text-[#1A1A1A] mb-[1.2rem] leading-[2.6rem] line-clamp-2">
              {novel.title}
            </h1>
            <div className="mb-[1.6rem]">
              <p className="text-[1.4rem] text-[#666] font-medium">
                {novel.author}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-[1.2rem] mb-[1.2rem]">
              <div className="flex items-center text-[1.3rem] text-[#666]">
                <Icon name="language" size={14} color="#999" />
                <span className='ml-[0.4rem]'>{novel.lang}</span>
              </div>
              <div className="flex items-center text-[1.3rem] text-[#666]">
                <Icon name="adult" size={14} color="#999" />
                <span className='ml-[0.4rem]'>{novel.grade}+</span>
              </div>
            </div>
            {chapters.length > 0 && (
              <div className="flex items-center text-[1.3rem] text-[#666]">
                <Icon name="read" size={14} color="#999" />
                <span className='ml-[0.4rem] font-medium'>
                  {chapters.length} {t('novel.chapters').toLowerCase()}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 小说简介 */}
      <NovelIntroduction novel={novel} />

      {/* 小说详情 */}
      <NovelDetail nextUrl={`/${locale}/novel/${novelId}/${chapters[1]?.title.replaceAll(' ', '-')}_${chapters[1]?.id}`} firstChapter={firstChapter} />

      <ShareButtons
        shareUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/${locale}/novel/${novelId}`}
        shareText={`${novel.title} by ${novel.author}`}
      />

      {/* 推荐小说 */}
      {novel.relatedNovelList && novel.relatedNovelList.length > 0 && (
        <div className="bg-white px-[1.6rem] py-[2rem] mb-[0.8rem]">
          <h2 className="text-black text-[1.8rem] font-bold mb-[1.6rem]">{t('novel.relatedNovels')}</h2>
          <div className="space-y-[1.4rem]">
            {novel.relatedNovelList.slice(0, 3).map((relatedNovel) => (
              <Link
                key={relatedNovel.id}
                href={`/${locale}/novel/${relatedNovel.id}`}
                className="flex space-x-[1.2rem] group"
              >
                <div className="w-[6rem] h-[8rem] bg-gray-200 rounded-[0.8rem] flex-shrink-0 overflow-hidden shadow-sm">
                  <ImageWithFallback
                    width={60}
                    height={80}
                    src={relatedNovel.cover}
                    alt={relatedNovel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <h3 className="text-[1.5rem] font-semibold text-black line-clamp-2 group-hover:text-[var(--color-primary)] transition-colors mb-[0.4rem]">
                    {relatedNovel.title}
                  </h3>
                  <p className="text-[1.2rem] text-gray-500">Novel</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 章节列表 */}
      <div className="bg-white mb-[7.2rem]">
        <div className="px-[1.6rem] py-[2rem]">
          <div className="flex items-center justify-between mb-[1.6rem]">
            <h2 className="text-black text-[1.8rem] font-bold">
              {t('novel.chapters')}
            </h2>
            <span className="text-[1.3rem] text-[#999]">
              {chapters.length} {t('novel.totalChapters').toLowerCase()}
            </span>
          </div>
          <div className="space-y-[0.1rem]">
            {displayedChapters.map((chapter) => (
              <Link 
                href={`/${locale}/novel/${novelId}/${chapter.title.replaceAll(' ', '-')}_${chapter.id}`} 
                key={chapter.id} 
                className="flex justify-between items-center h-[5.5rem] px-[0.8rem] rounded-[0.8rem] hover:bg-[#F5F7FA] transition-colors group"
              >
                <span className={`text-[1.4rem] font-medium flex-1 ${
                  chapter.unlockStatus === 0 ? 'text-[#999]' : 'text-[#333]'
                } group-hover:text-[var(--color-primary)] transition-colors truncate`}>
                  {chapter.title}
                </span>
                {chapter.unlockStatus === 0 && (
                  <Icon name="download" size={14} color="#999" />
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* 查看更多章节引导按钮 */}
        {hasMoreChapters && (
          <div className="px-[1.6rem] pb-[2rem]">
            <button
              onClick={handleDownload}
              className="w-full h-[5rem] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-[1.2rem] flex items-center justify-center space-x-[0.8rem] shadow-lg shadow-pink-200 active:shadow-md transition-all"
            >
              <Icon name="arrowDown" size={16} color="white" className="rotate-180" />
              <span className="text-white text-[1.6rem] font-bold">
                {t('novel.viewMoreChapters')} ({chapters.length - DISPLAY_CHAPTER_COUNT}+)
              </span>
            </button>
            <p className="text-center text-[1.2rem] text-[#999] mt-[0.8rem]">
              {t('novel.viewAllChapters')}
            </p>
          </div>
        )}
      </div>

      {/* 底部固定操作栏 */}
      <div className='fixed bottom-0 left-0 right-0 h-[7rem] bg-white border-t border-[#eee] flex items-center shadow-[0_-2px_12px_rgba(0,0,0,0.04)]'>
        <Link 
          href={`/${locale}/novel/${novelId}/${chapters[0]?.title.replaceAll(' ', '-')}_${chapters[0]?.id}`} 
          className='flex-1 flex items-center justify-center text-white h-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] transition-opacity active:opacity-80' 
        >
          <Icon name="read" size={20} color="white" />
          <span className='ml-[0.8rem] text-[1.6rem] font-bold'>{t('novel.readNow')}</span>
        </Link>
        <div className='h-full w-[1px] bg-[#eee]' />
        <button
          onClick={handleDownload}
          className='flex-1 flex items-center justify-center text-[#333] h-full transition-colors active:bg-[#F5F7FA]'
        >
          <Icon name="download" size={20} color="#666" />
          <span className='ml-[0.8rem] text-[1.6rem] font-bold'>{t('novel.download')}</span>
        </button>
      </div>
    </div>
  );
}

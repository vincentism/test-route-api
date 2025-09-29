import { NovelChapterListItem, NovelItem } from '@/types/api';
import Link from 'next/link';
import Icon from '../common/Icon';
import ImageWithFallback from '../common/ImageWithFallback';
import ShareButtons from '../common/ShareButtons';
import NovelDetail from './NovelDetail';
import NovelIntroduction from './NovelIntroduction';

interface MobileNovelDetailProps {
  novel: NovelItem;
  chapters: NovelChapterListItem[];
  locale: string;
  novelId: string;
  firstChapter: NovelChapterListItem;
}

/**
 * 移动端小说详情页
 */
export default function MobileNovelDetail({ novel, chapters, locale, novelId, firstChapter }: MobileNovelDetailProps) {
  return (
    <div className="min-h-screen bg-[#F8F8FA]">
      {/* 小说封面和基本信息 */}
      <div className="bg-white px-[1.6rem] flex space-x-[1.5rem] pt-[2rem] pb-[1.3rem] mb-[1rem]">
        <div className="w-[11.6rem] h-[17rem] bg-gray-200 rounded-lg flex-shrink-0 leading-1 shadow-md">
          <ImageWithFallback
            width={116}
            height={170}
            src={novel.cover}
            alt={novel.title}
            className="w-full h-full object-cover rounded-lg"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-[1.9rem] font-bold text-[#333] mb-[0.8rem] line-clamp-2 leading-[2.6rem]">
            {novel.title}
          </h1>
          <p className="text-[1.2rem] text-gray-600 my-[0.8rem]">BY: {novel.author}</p>
          <div className="flex items-center text-[1.2rem] text-[#666]">
            <Icon name="language" size={13} color="#999" /> <span className='w-[0.2rem] inline-block'></span>  {novel.lang}
            <span className='px-[0.5rem] inline-block text-[#666] font-bold'>·</span>
            <Icon name="adult" size={13} color="#999" />  <span className='w-[0.2rem] inline-block'></span> <span> {novel.grade}+</span>
          </div>
        </div>
      </div>

      {/* 小说简介 */}
      <NovelIntroduction novel={novel} />

      {/* 小说详情 */}
      <NovelDetail nextUrl={`/${locale}/novel/${novelId}/${chapters[1].title.replaceAll(' ', '-')}_${chapters[1].id}`} firstChapter={firstChapter} />

      <ShareButtons
        shareUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/${locale}/novel/${novelId}`}
        shareText={`${novel.title} by ${novel.author}`}
      />

      {/* 推荐小说 */}
      {novel.relatedNovelList && novel.relatedNovelList.length > 0 && (
        <div className="bg-white p-[1.6rem] mb-[1rem]">
          <h2 className="text-black text-[1.6rem] font-bold mb-[1.2rem]">Related Novels</h2>
          <div className="space-y-[1.2rem]">
            {novel.relatedNovelList.slice(0, 3).map((relatedNovel) => (
              <Link
                key={relatedNovel.id}
                href={`/${locale}/novel/${relatedNovel.id}`}
                className="flex space-x-[1.2rem] group"
              >
                <div className="w-[6rem] h-[8rem] bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
                  <ImageWithFallback
                    width={60}
                    height={80}
                    src={relatedNovel.cover}
                    alt={relatedNovel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[1.4rem] font-medium text-black line-clamp-2 group-hover:text-[#FF598A] transition-colors">
                    {relatedNovel.title}
                  </h3>
                  <p className="text-[1.2rem] text-gray-500 mt-[0.4rem]">Novel</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 章节列表 */}
      <div className="bg-white p-[1.6rem]">
        <h2 className="text-black text-[1.6rem] font-bold">{chapters.length} Chapters</h2>
        <div>
          {chapters.map((chapter) => (
            <Link href={`/${locale}/novel/${novelId}/${chapter.title.replaceAll(' ', '-')}_${chapter.id}`} key={chapter.id} className="flex justify-between items-center h-[5.5rem] leading-[5.5rem] border-b border-[#eee] last:border-b-0">
              <span className="text-[1.3rem] text-black">{chapter.title}</span>
              <Icon name="download" size={13} color="#999" />
            </Link>
          ))}
        </div>
      </div>

      <div className='fixed bottom-0 left-0 right-0 h-[6rem] bg-white border-t border-[#eee] flex items-center'>
        <Link href={`/${locale}/novel/${novelId}/${chapters[0].title.replaceAll(' ', '-')}_${chapters[0].id}`} className='flex-1 flex items-center justify-center text-[#FF598A] h-full' >
          <span className='text-[1.5rem] font-bold'>Read Now</span>
        </Link>
        <div className='h-full w-[1px] bg-[#eee]'>

        </div>
        <div className='flex-1 flex items-center justify-center text-black h-full'>
          <span className='text-[1.5rem] font-bold'>Download</span>
        </div>
      </div>
    </div >
  );
}

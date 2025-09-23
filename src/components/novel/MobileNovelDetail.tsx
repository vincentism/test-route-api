import { NovelChapterListItem, NovelItem } from '@/types/api';
import Link from 'next/link';
import Icon from '../common/Icon';
import ImageWithFallback from '../common/ImageWithFallback';

interface MobileNovelDetailProps {
  novel: NovelItem;
  chapters: NovelChapterListItem[];
  locale: string;
  novelId: string;
}

/**
 * 移动端小说详情页
 */
export default function MobileNovelDetail({ novel, chapters, locale, novelId }: MobileNovelDetailProps) {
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

      <div className="bg-white  p-[1.6rem] mb-[1rem]">
        <div className="mb-[1rem]">
          {novel.tagList.map((tag) => (
            <div key={tag.id} className="text-[1.4rem] text-[#FF598A] inline-block bg-[#FEECF5] mr-[1rem] px-[1rem] rounded-full mb-[0.5rem] h-[3rem] leading-[3rem]">
              {tag.name}
            </div>
          ))}
        </div>
        <h2 className="text-black text-[1.6rem] font-bold">Introduction</h2>
        <p className="text-[1.6rem] leading-[2.1rem] text-gray-600 line-clamp-3">
          {novel.summary}
        </p>
        <div className='h-[2.1rem] leading-[2.1rem text-right'>
          <Icon name="arrowDown" size={13} color="#999" />
        </div>
      </div>

      {/* 章节列表 */}
      <div className="bg-white p-[1.6rem]">
        <h2 className="text-black text-[1.6rem] font-bold">3222 Chapters</h2>
        <div>
          {chapters.map((chapter) => (
            <Link href={`/${locale}/novel/${novelId}/${chapter.title.replaceAll(' ', '-')}_${chapter.id}`} key={chapter.id} className="flex justify-between items-center h-[5.5rem] leading-[5.5rem] border-b border-[#eee] last:border-b-0">
              <span className="text-[1.3rem] text-black">{chapter.title}</span>
              <Icon name="download" size={13} color="#999" />
            </Link>
          ))}
        </div>
      </div>

      <div className='fixed bottom-0 left-0 right-0 h-[6rem] bg-white border-t border-[#eee] flex items-center '>
        <div className='flex-1 flex items-center justify-center text-[#FF598A]'>
          <span className='text-[1.5rem] font-bold'>Read Now</span>
        </div>
        <div className='h-full w-[1px] bg-[#eee]'>

        </div>
        <div className='flex-1 flex items-center justify-center text-black'>
          <span className='text-[1.5rem] font-bold'>Download</span>
        </div>
      </div>
    </div>
  );
}

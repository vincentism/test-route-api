'use client';

import { useState } from "react";
import Icon from "@/components/common/Icon";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { useAppDownload } from "@/hooks/useAppDownload";
import { useTranslation } from "@/hooks/useTranslation";
import { Dictionary } from "@/lib/dictionaries";

interface PromoBannerProps {
  dictionary?: Dictionary;
  lang?: string;
}

/**
 * 推广横幅组件
 * 移动端专用
 */
export default function PromoBanner({ dictionary, lang }: PromoBannerProps) {
  const { handleDownload } = useAppDownload({
    lang: lang || '',
  });
  const { t } = useTranslation({ dictionary });
  const [isVisible, setIsVisible] = useState(true);

  // 如果隐藏了就不渲染
  if (!isVisible) return null;

  return (
    <div className='w-[36rem] h-[6.4rem] fixed bottom-[3rem] left-0 right-0 mx-auto rounded-[0.8rem] bg-[linear-gradient(93deg,var(--color-primary-hover),var(--color-primary))] flex items-center justify-center'>
      <span className="inline-block w-[0.8rem]"></span>

      <div className="w-[6.4rem] h-full relative">
        <ImageWithFallback
          width={64}
          height={76}
          src={'/images/promo-banner.webp'}
          className="w-full h-[7.6rem] bottom-0 absolute object-cover rounded-lg"
          fallbackClassName="w-full h-40 bg-gray-300 rounded-lg" 
          alt={t('promoBanner.message')} />
      </div>


      <div className="flex-1 max-w-[20rem]" onClick={handleDownload}>
        <span className="text-[#fff] text-[1.4rem] font-bold leading-[1.2]">{t('promoBanner.message')}</span>
      </div>

      <button className="h-[2.8rem] leading-[2.8rem] px-[1.6rem] rounded-full bg-[#fff]" onClick={handleDownload}>
        <span className="text-[#FF5858] font-bold text-[1.4rem]">{t('promoBanner.open')}</span>
      </button>

      <span className="inline-block w-[1.2rem]"></span>

      <button className='absolute right-0 top-0 p-[0.4rem]' onClick={() => setIsVisible(false)} aria-label={t('promoBanner.close')}>
        <Icon name='close' size='1.5rem' color="#fff"  />
      </button>
    </div>
  );
}

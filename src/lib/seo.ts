import { Metadata } from 'next';
import { NovelChapterListItem, NovelItem, SEODetailData, TagList } from '@/types/api';
import { apiClient } from './api-client';
import { appConfig } from './app-config';
import { extractIdFromCompositeParam } from './util';

export enum SeoPageType {
  HOME = 0, // 首页
  HOME_COLUMN = 1, // 栏目详情
  NOVEL_DETAIL = 2, // 小说详情
  CHAPTER_DETAIL = 3, // 章节详情
  CUSTOM_PATH = 5
}


/**
 * 通用的占位符替换函数
 * 将字符串中的 ${key} 格式的占位符替换为对应的数据值
 */
function replacePlaceholders(template: string, data: Record<string, any>): string {
  // 匹配 ${...} 格式的占位符，[^}]+ 表示匹配除了 } 之外的任意字符
  const regex = /\$\{([^}]+)\}/g;

  return (template || '').replace(regex, (match, key) => {
    // key 就是括号中捕获的内容
    return data[key] || ''; // 如果找不到对应的值，保持原占位符不变
  });
}

const domain = process.env.NEXT_PUBLIC_BASE_URL;

/**
 * 使用占位符替换生成SEO数据
 */
export function generateSeoFromTemplate(
  seoDetail: SEODetailData,
  placeholderData: Record<string, any>,
  url: string,
  locale: string,
  image?: string
): Metadata {
  // 添加 appName 到占位符数据中
  const dataWithAppName = { ...placeholderData, appName: appConfig.appName };

  const title = replacePlaceholders(seoDetail.titleConfig, dataWithAppName);
  const description = replacePlaceholders(seoDetail.pageConfig, dataWithAppName);
  const keywords = replacePlaceholders(seoDetail.keywordConfig, dataWithAppName);



  // // 解析分享配置
  // let shareConfig: any;
  // try {
  //   shareConfig = JSON.parse(seoDetail.shareConfig);
  // } catch (error) {
  //   // 如果解析失败，使用默认配置
  //   shareConfig = {
  //     facebook: { title: '', desc: '', img: '' },
  //     twitter: { title: '', desc: '', img: '' },
  //     whatsapp: { title: '', desc: '', img: '' },
  //     telegram: { title: '', desc: '', img: '' }
  //   };
  // }

  // // 对分享配置也进行占位符替换
  // const processShareConfig = (config: any): any => {
  //   if (typeof config === 'string') {
  //     return replacePlaceholders(config, placeholderData);
  //   } else if (typeof config === 'object' && config !== null) {
  //     const processed: any = {};
  //     for (const [key, value] of Object.entries(config)) {
  //       processed[key] = processShareConfig(value);
  //     }
  //     return processed;
  //   }
  //   return config;
  // };

  // shareConfig = processShareConfig(shareConfig) as any;

  return {
    title, 
    description, 
    keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url: url,
      siteName: appConfig.appName,
      images: [
        {
          url: image || `${process.env.NEXT_PUBLIC_BASE_URL}/logo.webp`, // Must be an absolute URL
          width: 800,
          height: 600,
        },
      ],
      locale: locale,
      type: 'website',
    },
  };
}

function removeTitlesFromUrl(url: string) {
  // 分割URL为路径片段（去除首尾斜杠，避免空字符串）
  const segments = url.replace(/^\/+|\/+$/g, '').split('/');

  // 处理每个片段：如果包含`_`，则提取`_`后面的部分（ID）；否则保留原片段
  const processedSegments = segments.map(segment => {
    const underscoreIndex = segment.lastIndexOf('_');
    // 仅当片段包含`_`且`_`不是最后一个字符时，提取ID
    if (underscoreIndex !== -1 && underscoreIndex < segment.length - 1) {
      return segment.slice(underscoreIndex + 1);
    }
    // 不包含`_`的片段（如/pl、/novel）直接保留
    return segment;
  });

  // 重组为URL格式（首尾加斜杠，片段用斜杠连接）
  return `/${processedSegments.join('/')}`.replace(/\/+/g, '/'); // 处理重复斜杠
}


export async function generateMetadata({ params, pageType }: { params: any, pageType: SeoPageType }): Promise<Metadata> {
  let { locale, homeId, novelId, chapterId } = await params;
  locale = locale || 'pl';
  homeId = decodeURIComponent(homeId || '');
  novelId = decodeURIComponent(novelId || '');
  chapterId = decodeURIComponent(chapterId || '');
  chapterId = decodeURIComponent(chapterId || '');

  let novelData: NovelItem | any = {};
  let chapterData: NovelChapterListItem | any = {};
  if (novelId) {
    const id = extractIdFromCompositeParam(novelId);
    const novelDetail = await apiClient.getNovelDetail(id);
    novelData = novelDetail.data;
  }
  if (chapterId) {
    const cId = extractIdFromCompositeParam(chapterId);
    const nId = extractIdFromCompositeParam(novelId);
    const chapterDetail = await apiClient.getNovelChapterDetail(nId, cId);
    chapterData = chapterDetail.data;
  }
  switch (pageType) {
    case SeoPageType.HOME:
      const homeSeoDetail = (await apiClient.getSEODetail({ clientId: appConfig.clientId, lang: locale, sourcePath: `/${locale}`, type: SeoPageType.HOME }))?.data || {};
      return { ...generateSeoFromTemplate(homeSeoDetail, {}, `${domain}/${locale}`, locale) };
    case SeoPageType.HOME_COLUMN:
      const homeColumnSeoDetail = (await apiClient.getSEODetail({ clientId: appConfig.clientId, lang: locale, sourcePath: removeTitlesFromUrl(`/${locale}/stories/${homeId}`), type: SeoPageType.HOME_COLUMN }))?.data || {};
      const homeTitle = homeId.split('_')[0];
      return { ...generateSeoFromTemplate(homeColumnSeoDetail, { homeTitle }, `${domain}/${locale}/stories/${homeId}`, locale) };
    case SeoPageType.NOVEL_DETAIL:
      const novelSeoDetail = (await apiClient.getSEODetail({ clientId: appConfig.clientId, lang: locale, sourcePath: removeTitlesFromUrl(`/${locale}/novel/${novelId}`), type: SeoPageType.NOVEL_DETAIL }))?.data || {};

      return {
        ...generateSeoFromTemplate(novelSeoDetail, {
          novelTitle: novelData.title,
          novelDesc: novelData.summary,
          novelAuthor: novelData.author,
          novelTags: novelData.tagList.map((tag: TagList) => tag.name).join(','),
          novelChapterCount: novelData.chapterCount,
          novelChapterStatus: novelData.chapterStatus,
        }, `${domain}/${locale}/novel/${novelId}`, locale, novelData?.cover)
      };
    case SeoPageType.CHAPTER_DETAIL:
      const chapterSeoDetail = (await apiClient.getSEODetail({ clientId: appConfig.clientId, lang: locale, sourcePath: removeTitlesFromUrl(`/${locale}/novel/${novelId}/chapter/${chapterId}`), type: SeoPageType.CHAPTER_DETAIL }))?.data || {};

      return {
        ...generateSeoFromTemplate(chapterSeoDetail, {
          novelTitle: novelData.title,
          novelDesc: novelData.summary,
          novelAuthor: novelData.author,
          novelTags: novelData.tagList.map((tag: TagList) => tag.name).join(','),
          novelChapterCount: novelData.chapterCount,
          novelChapterStatus: novelData.chapterStatus,
          chapterTitle: chapterData.title,
          chapterNum: chapterData.chapterNum,
        }, `${domain}/${locale}/novel/${novelId}/chapter/${chapterId}`, locale, novelData?.cover)
      };
    default:
      return { title: '', description: '', keywords: '' };
  }
}










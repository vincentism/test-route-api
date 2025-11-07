import { Metadata } from 'next';
import { NovelChapterListItem, NovelItem, SEODetailData, TagList } from '@/types/api';
import { apiClient } from './api-client';
import { appConfig, getPlatformConfig } from './app-config';
import { headers } from 'next/headers';
import { getDeviceFromHeaders } from './device-detection';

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
  platformConfig: { appName: string; [key: string]: any }
): Metadata {
  // 添加 appName 到占位符数据中
  const dataWithAppName = { ...placeholderData, appName: platformConfig.appName };
  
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

  return { title, description, keywords, openGraph: {
    title,
    description,
    url: url,
    siteName: platformConfig.appName,
    images: [
      {
        url: `${process.env.NEXT_PUBLIC_BASE_URL}/${platformConfig.logo}`, // Must be an absolute URL
        width: 800,
        height: 600,
      },
    ],
    locale: locale,
    type: 'website',
  }, };
}



export async function generateMetadata({ params, pageType }: { params: any, pageType: SeoPageType }): Promise<Metadata> {
  let { locale, homeId, novelId, chapterId } = await params;
  locale = locale || 'pl';
  homeId = decodeURIComponent(homeId  || '');
  novelId = decodeURIComponent(novelId || '');
  chapterId = decodeURIComponent(chapterId || '');
  chapterId = decodeURIComponent(chapterId ||'');
  
  // 检测设备信息并获取对应平台配置
  const headersList = await headers();
  const deviceInfo = getDeviceFromHeaders(headersList);
  const platformConfig = getPlatformConfig(deviceInfo);
  
  let novelData: NovelItem | any = {};
  let chapterData: NovelChapterListItem | any = {};
  if (novelId) {
    const arrParams = novelId.split('_');
    const id = arrParams[arrParams.length - 1];
    const novelDetail = await apiClient.getNovelDetail(id);
    novelData = novelDetail.data;
  }
  if (chapterId) {
    const arrParams = chapterId.split('_');
    const novelArrParams = novelId.split('_');
    const cId = arrParams[arrParams.length - 1];
    const nId = novelArrParams[novelArrParams.length - 1];
    const chapterDetail = await apiClient.getNovelChapterDetail(nId, cId);
    chapterData = chapterDetail.data;
  }
  switch (pageType) {
    case SeoPageType.HOME:
      const homeSeoDetail = (await apiClient.getSEODetail({ clientId: appConfig.clientId, lang: locale, sourcePath: `/${locale}`, type: SeoPageType.HOME }))?.data || {};
      return { ...generateSeoFromTemplate(homeSeoDetail, {}, `${domain}/${locale}`, locale, platformConfig) };
    case SeoPageType.HOME_COLUMN:
      const homeColumnSeoDetail = (await apiClient.getSEODetail({ clientId: appConfig.clientId, lang: locale, sourcePath: `/${locale}/stories/${homeId}`, type: SeoPageType.HOME_COLUMN }))?.data || {};
      const homeTitle = homeId.split('_')[0];
      return { ...generateSeoFromTemplate(homeColumnSeoDetail, { homeTitle }, `${domain}/${locale}/stories/${homeId}`, locale, platformConfig) };
    case SeoPageType.NOVEL_DETAIL:
      const novelSeoDetail = (await apiClient.getSEODetail({ clientId: appConfig.clientId, lang: locale, sourcePath: `/${locale}/novel/${novelId}`, type: SeoPageType.NOVEL_DETAIL }))?.data || {};

      return {
        ...generateSeoFromTemplate(novelSeoDetail, {
          novelTitle: novelData.title,
          novelDesc: novelData.summary,
          novelAuthor: novelData.author,
          novelTags: novelData.tagList.map((tag: TagList) => tag.name).join(','),
          novelChapterCount: novelData.chapterCount,
          novelChapterStatus: novelData.chapterStatus,
        }, `${domain}/${locale}/novel/${novelId}`, locale, platformConfig)
      };
    case SeoPageType.CHAPTER_DETAIL:
      const chapterSeoDetail = (await apiClient.getSEODetail({ clientId: appConfig.clientId, lang: locale, sourcePath: `/${locale}`, type: SeoPageType.CHAPTER_DETAIL }))?.data || {};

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
        }, `${domain}/${locale}/novel/${novelId}/chapter/${chapterId}`, locale, platformConfig)
      };
    default:
      return { title: '', description: '', keywords: '' };
  }
}










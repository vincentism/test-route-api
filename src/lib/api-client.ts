import { ConfigResponse, HomeDetailResponse, HomeListResponse, LoginResponse, NovelChapterDetailResponse, NovelChapterListResponse, NovelDetailResponse, SEODetailResponse } from '@/types/api';
import { headers } from 'next/headers';
import { getCountryByLocale } from './i18n';
import { serverCache } from './server-cache';
import md5 from "md5";
import { debugLog } from './util';
import { appConfig } from './app-config';


// 扩展RequestInit类型以支持params和locale
interface ExtendedRequestInit extends RequestInit {
  params?: Record<string, any>;
  locale?: string;
}

const BASE_URL = process.env.API_BASE_URL;
const BASE_TOKEN = process.env.BASE_TOKEN;

// Static headers configuration (without locale-specific values)
const BASE_HEADERS = {
  'device-id': process.env.NODE_ENV === 'development' ? '932ca4e9e2ab48f69a4d5ee1ec1d6b6307459a5f821748dd926772dd06b8e12e' : 'a3f8c7e2b5d491a6c8e3f7a2b4d6e8f1c9a2b5d8e3f6a7c8b9d2e5f8a1b4c7d6',
  'device-language': process.env.NODE_ENV === 'development' ? 'en' : (global as any).deviceLanguage,
  'madId': 'd09ae31c-a41c-422c-9772-fd52c95b3029',
  'appId': appConfig.appId,
  'appVersion': '1.3.1',
  'version-build': '2025102902',
  'os-type': 'ios',
  'client-id': appConfig.clientId,
};

/**
 * 从Next.js headers中获取当前请求的locale
 * middleware会将locale添加到x-locale header中
 */
async function getCurrentLocaleFromHeaders(): Promise<string> {
  try {
    const headersList = await headers();
    const locale = headersList.get('x-locale');
    return locale || 'en';
  } catch (error: any) {
    // 如果无法获取headers（比如在某些边缘情况下），返回默认值
    console.warn('Unable to get locale from headers, using default:', error);
    return 'en';
  }
}

/**
 * 获取动态的headers，优先从 middleware 设置的 headers 中读取
 * 如果没有，则根据 locale 计算（兜底逻辑）
 */
async function getDynamicHeaders(explicitLocale?: string): Promise<Record<string, string>> {
  try {
    // 🎯 优先从 middleware 设置的 headers 中读取（已经计算好了）
    const headersList = await headers();
    const localeFromHeader = headersList.get('x-locale');
    const countryFromHeader = headersList.get('x-country');
    const timezoneFromHeader = headersList.get('x-timezone');

    if (localeFromHeader && countryFromHeader && timezoneFromHeader) {
      return {
        ...BASE_HEADERS,
        'content-language': localeFromHeader,
        'country': countryFromHeader,
        'region': countryFromHeader,
        'timeZone': timezoneFromHeader,
      };
    }
  } catch {
    // 无法获取 headers，使用兜底逻辑
  }

  // 🔄 兜底逻辑：自己计算（用于没有经过 middleware 的场景，如构建时）
  const locale = explicitLocale || await getCurrentLocaleFromHeaders();
  const country = getCountryByLocale(locale);

  return {
    ...BASE_HEADERS,
    'content-language': locale,
    'country': country,
    'region': country,
    'timeZone': getTimezoneByCountry(country),
  };
}

/**
 * 根据国家代码获取时区
 */
function getTimezoneByCountry(country: string): string {
  const timezoneMap: Record<string, string> = {
    'US': 'America/New_York',
    'PL': 'Europe/Warsaw',
    'DE': 'Europe/Berlin',
    'FR': 'Europe/Paris',
    'ES': 'Europe/Madrid',
    'IT': 'Europe/Rome',
    'PT': 'Europe/Lisbon',
    'RU': 'Europe/Moscow',
    'SA': 'Asia/Riyadh',
    'BG': 'Europe/Sofia',
    'CZ': 'Europe/Prague',
    'DK': 'Europe/Copenhagen',
    'GR': 'Europe/Athens',
    'IL': 'Asia/Jerusalem',
    'HR': 'Europe/Zagreb',
    'HU': 'Europe/Budapest',
    'NL': 'Europe/Amsterdam',
    'NO': 'Europe/Oslo',
    'RO': 'Europe/Bucharest',
    'TH': 'Asia/Bangkok',
    'TR': 'Europe/Istanbul',
    'UA': 'Europe/Kiev',
    'VN': 'Asia/Ho_Chi_Minh',
  };

  return timezoneMap[country] || 'UTC';
}

/**
 * 验证ID是否为有效的数字格式
 * @param id - 要验证的ID
 * @param fieldName - 字段名称（用于错误提示）
 * @returns true if valid
 * @throws Error if invalid
 */
function validateNumericId(id: string | undefined | null, fieldName: string = 'ID'): void {
  if (!id || id === 'undefined' || id === 'null') {
    throw new Error(`${fieldName} is required`);
  }

  // 检查是否全部由数字组成
  if (!/^\d+$/.test(id)) {
    throw new Error(`${fieldName} must contain only numeric characters. Received: ${id}`);
  }
}



class APIClient {
  private static instance: APIClient;

  private constructor() {
    // 确保只在服务端运行
    if (typeof window !== 'undefined') {
      throw new Error('APIClient can only be used on the server side');
    }
  }

  static getInstance(): APIClient {
    // 确保只在服务端运行
    if (typeof window !== 'undefined') {
      throw new Error('APIClient can only be used on the server side');
    }

    if (!APIClient.instance) {
      APIClient.instance = new APIClient();
    }
    return APIClient.instance;
  }

  private async getHeaders(locale?: string, isGetToken = true): Promise<HeadersInit> {
    const token = BASE_TOKEN;
    const dynamicHeaders = await getDynamicHeaders(locale);
    return {
      ...dynamicHeaders,
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    };
  }


  async request<T>(endpoint: string, options: ExtendedRequestInit = {}): Promise<T> {
    const method = options.method || 'GET';
    const fullUrl = `${BASE_URL}${endpoint}`;
    const { locale, ...fetchOptions } = options;


    // 检查是否应该使用缓存
    if (serverCache.shouldCache(method, fullUrl)) {
      // 尝试从缓存获取
      const cachedData = serverCache.get<T>(method, fullUrl, options.params);
      if (cachedData) {
        return cachedData;
      }
    }

    debugLog([`fetch ${fullUrl}`]);
    const headers = await this.getHeaders(locale, !fullUrl.includes('/api/config'));
    const response = await fetch(fullUrl, {
      ...fetchOptions,
      headers: {
        ...headers,
        ...fetchOptions.headers,
        ...(fetchOptions.headers as any)?.['Content-Type'] ? { 'Content-Type': (fetchOptions.headers as any)?.['Content-Type'] } : {
          'Content-Type': 'application/json',
        },
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const jsonBody = await response.json();
    // debugLog([`${method} ${fullUrl}`, jsonBody]);
    debugLog([`${method} ${fullUrl}`, jsonBody]);

    switch (jsonBody.code) {
      case 'INVALID_TOKEN':
      case 'TOKEN_TIMEOUT':
      case 'BE_REPLACED':

        throw new Error(`API request failed: INVALID_TOKEN`);
      default:
        break;
    }

    // 缓存成功的响应
    if (serverCache.shouldCache(method, fullUrl)) {
      serverCache.set(method, fullUrl, jsonBody, undefined, options.params);
    }

    return jsonBody;
  }

  async getConfig(locale?: string): Promise<ConfigResponse> {
    return this.request<ConfigResponse>('/api/config', { locale });
  }

  async getNovelDetail(novelId: string, locale?: string): Promise<NovelDetailResponse> {
    validateNumericId(novelId, 'Novel ID');

    return this.request<NovelDetailResponse>(`/api/novel/getDetail?id=${novelId}`, {
      method: 'GET',
      params: { id: novelId },
      locale,
    });
  }

  async getHomeDetail(id: string, locale?: string): Promise<HomeDetailResponse> {
    validateNumericId(id, 'Home ID');

    return this.request<HomeDetailResponse>(`/api/home/detail?id=${id}`, {
      method: 'GET',
      params: { id },
      locale,
    });
  }

  async getHomeList(locale?: string): Promise<HomeListResponse> {
    // 如果没有传入locale，从headers自动获取
    const lang = locale || await getCurrentLocaleFromHeaders();
    return this.request<HomeListResponse>(`/api/home/list?lang=${lang}`, {
      method: 'GET',
      locale,
    });
  }


  async getNovelChapterList(id: string, locale?: string, pageSize: number = 99): Promise<NovelChapterListResponse> {
    validateNumericId(id, 'Novel ID');

    return this.request<NovelChapterListResponse>(`/api/novel/getChapterList?id=${id}&pageNum=1&pageSize=${pageSize}`, {
      method: 'GET',
      params: { id, pageNum: 1, pageSize },
      locale,
    });
  }

  async getNovelChapterDetail(novelId: string, chapterId: string, locale?: string): Promise<NovelChapterDetailResponse> {
    validateNumericId(novelId, 'Novel ID');
    validateNumericId(chapterId, 'Chapter ID');

    return this.request<NovelChapterDetailResponse>(`/api/novel/getChapterDetail?id=${novelId}&chapterId=${chapterId}`, {
      method: 'GET',
      params: { id: novelId, chapterId },
      locale,
    });
  }

  /**
   * 缓存管理方法
   */

  /**
   * 更新缓存配置
   */
  updateCacheConfig(config: { enabled?: boolean; defaultTTL?: number; maxSize?: number }): void {
    serverCache.updateConfig(config);
  }

  /**
   * 清除特定API的缓存
   */
  clearCache(method: string, endpoint: string, params?: Record<string, any>): boolean {
    const fullUrl = `${BASE_URL}${endpoint}`;
    return serverCache.delete(method, fullUrl, params);
  }

  /**
   * 清除所有缓存
   */
  clearAllCache(): void {
    serverCache.clear();
  }

  /**
   * 获取缓存统计信息
   */
  getCacheStats() {
    return serverCache.getStats();
  }


  async getSEODetail({ clientId, lang, sourcePath, type }: { clientId: string, lang: string, sourcePath: string, type: number }): Promise<SEODetailResponse> {
    const time = Date.now().toString();
    const key = 'd4e903c93cd8412a80b5fd88eee0e045';
    const sign = md5(`clientId=${clientId}&lang=${lang}&sourcePath=${decodeURIComponent(sourcePath)}&type=${type}&key=${key}&timestamp=${time}`);
    return this.request<SEODetailResponse>(`/api/seo/detail?clientId=${clientId}&lang=${lang}&sourcePath=${decodeURIComponent(sourcePath)}&type=${type}&key=${key}&timestamp=${time}`, {
      method: 'GET',
      headers: {
        sign,
        timestamp: time,
        'Content-Type': 'application/json'
      },
    });
  }
}

export const apiClient = APIClient.getInstance();

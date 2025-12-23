import 'server-only';
import { Locale } from './i18n';

export type Dictionary = typeof import('@/locales/en.json');

// 翻译缓存
const dictionaries: Record<string, () => Promise<Dictionary>> = {
  en: () => import('@/locales/en.json').then((module) => module.default as Dictionary),
  pl: () => import('@/locales/pl.json').then((module) => module.default as Dictionary),
  de: () => import('@/locales/de.json').then((module) => module.default as Dictionary),
  fr: () => import('@/locales/fr.json').then((module) => module.default as Dictionary),
  es: () => import('@/locales/es.json').then((module) => module.default as Dictionary),
  it: () => import('@/locales/it.json').then((module) => module.default as Dictionary),
  pt: () => import('@/locales/pt.json').then((module) => module.default as Dictionary),
  ru: () => import('@/locales/ru.json').then((module) => module.default as Dictionary),
  ar: () => import('@/locales/ar.json').then((module) => module.default as Dictionary),
  bg: () => import('@/locales/bg.json').then((module) => module.default as Dictionary),
  cs: () => import('@/locales/cs.json').then((module) => module.default as Dictionary),
  da: () => import('@/locales/da.json').then((module) => module.default as Dictionary),
  el: () => import('@/locales/el.json').then((module) => module.default as Dictionary),
  he: () => import('@/locales/he.json').then((module) => module.default as Dictionary),
  hr: () => import('@/locales/hr.json').then((module) => module.default as Dictionary),
  hu: () => import('@/locales/hu.json').then((module) => module.default as Dictionary),
  nl: () => import('@/locales/nl.json').then((module) => module.default as Dictionary),
  no: () => import('@/locales/no.json').then((module) => module.default as Dictionary),
  ro: () => import('@/locales/ro.json').then((module) => module.default as Dictionary),
  th: () => import('@/locales/th.json').then((module) => module.default as Dictionary),
  tr: () => import('@/locales/tr.json').then((module) => module.default as Dictionary),
  uk: () => import('@/locales/uk.json').then((module) => module.default as Dictionary),
  vi: () => import('@/locales/vi.json').then((module) => module.default as Dictionary),
};

// 服务器端同步缓存
const syncCache = new Map<Locale, Dictionary>();

/**
 * 获取指定语言环境的翻译字典
 * @param locale 语言代码
 * @returns 翻译字典对象
 */
export async function getDictionary(locale: Locale = 'en'): Promise<Dictionary> {
  // 兼容处理：如果传入的不是有效的 locale（如 atom.xml、sitemap 等），直接返回英文
  if (!locale || typeof locale !== 'string' || locale.includes('.') || locale.includes('/')) {
    console.warn(`Invalid locale format: ${locale}, using en as fallback`);
    const dictionary = await dictionaries.en();
    return dictionary;
  }

  // 检查同步缓存（用于同一请求内重复调用）
  if (syncCache.has(locale)) {
    return syncCache.get(locale)!;
  }

  try {
    // 防御性检查：确保 locale 存在于 dictionaries 中
    if (!dictionaries[locale]) {
      console.warn(`Dictionary not found for locale: ${locale}, falling back to en`);
      if (locale !== 'en') {
        const dictionary = await dictionaries.en();
        syncCache.set(locale, dictionary);
        return dictionary;
      }
      return {} as Dictionary;
    }

    const dictionary = await dictionaries[locale]();
    syncCache.set(locale, dictionary);
    return dictionary;
  } catch (error) {
    console.warn(`error getting dictionary for ${locale}, error: ${error}`);
    // 回退到英文
    if (locale !== 'en') {
      try {
        const dictionary = await dictionaries.en();
        syncCache.set(locale, dictionary);
        return dictionary;
      } catch {
        return {} as Dictionary;
      }
    }
    return {} as Dictionary;
  }
}

/**
 * 获取嵌套的翻译值
 * @param dictionary 翻译字典
 * @param key 翻译键（支持点号分隔的嵌套路径）
 * @returns 翻译后的文本
 */
export function getNestedValue(dictionary: Dictionary, key: string): string {
  const keys = key.split('.');
  let value: any = dictionary;
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key; // 找不到时返回原始键
    }
  }
  
  return (value !== undefined && value !== null) ? value : key;
}

/**
 * 清空同步缓存（用于测试或开发）
 */
export function clearDictionaryCache() {
  syncCache.clear();
}


import { Locale } from '@/lib/i18n';
import { useParams } from 'next/navigation';

type TranslationData = Record<string, any>;

// 简单的翻译函数
function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((current, key) => current?.[key], obj) || path;
}

export function useTranslation() {
  const params = useParams();
  const locale = (params?.locale as Locale) || 'en';
  
  // 动态导入翻译文件
  const getTranslations = async (namespace: string = 'common'): Promise<TranslationData> => {
    try {
      const translations = await import(`@/locales/${locale}/${namespace}.json`);
      return translations.default;
    } catch (error) {
      console.warn(`Translation file not found for ${locale}/${namespace}`);
      // 回退到默认语言
      if (locale !== 'en') {
        const fallback = await import(`@/locales/en/${namespace}.json`);
        return fallback.default;
      }
      return {};
    }
  };
  
  // 同步获取翻译（用于服务端）
  const getTranslationsSync = (namespace: string = 'common'): TranslationData => {
    try {
      // 在服务端，我们需要使用 require 或 fs
      const translations = require(`@/locales/${locale}/${namespace}.json`);
      return translations;
    } catch (error) {
      console.warn(`Translation file not found for ${locale}/${namespace}`);
      if (locale !== 'en') {
        try {
          const fallback = require(`@/locales/en/${namespace}.json`);
          return fallback;
        } catch {
          return {};
        }
      }
      return {};
    }
  };
  
  const t = (key: string, namespace: string = 'common', translations?: TranslationData): string => {
    if (translations) {
      return getNestedValue(translations, key);
    }
    // 客户端异步获取
    return key; // 临时返回key，实际使用时需要异步处理
  };
  
  return {
    locale,
    t,
    getTranslations,
    getTranslationsSync,
  };
}

'use client';

import { Locale } from '@/lib/i18n';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type TranslationData = Record<string, any>;

// 简单的翻译函数
function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((current, key) => current?.[key], obj) || path;
}

// 翻译缓存
const translationCache = new Map<string, TranslationData>();

export function useTranslation() {
  const params = useParams();
  const locale = (params?.locale as Locale) || 'en';
  const [translations, setTranslations] = useState<TranslationData>({});
  const [isLoading, setIsLoading] = useState(true);

  // 加载翻译数据
  useEffect(() => {
    const loadTranslations = async () => {
      const cacheKey = `${locale}/common`;

      if (translationCache.has(cacheKey)) {
        setTranslations(translationCache.get(cacheKey)!);
        setIsLoading(false);
        return;
      }

      try {
        const translationData = await import(`@/locales/${locale}/common.json`);
        const data = translationData.default;
        translationCache.set(cacheKey, data);
        setTranslations(data);
      } catch (error) {
        console.warn(`Translation file not found for ${locale}/common`);
        // 回退到默认语言
        if (locale !== 'en') {
          try {
            const fallbackData = await import(`@/locales/en/common.json`);
            const data = fallbackData.default;
            translationCache.set(cacheKey, data);
            setTranslations(data);
          } catch {
            setTranslations({});
          }
        } else {
          setTranslations({});
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadTranslations();
  }, [locale]);

  // 动态导入翻译文件
  const getTranslations = async (namespace: string = 'common'): Promise<TranslationData> => {
    const cacheKey = `${locale}/${namespace}`;

    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey)!;
    }

    try {
      const translations = await import(`@/locales/${locale}/${namespace}.json`);
      const data = translations.default;
      translationCache.set(cacheKey, data);
      return data;
    } catch (error) {
      console.warn(`Translation file not found for ${locale}/${namespace}`);
      // 回退到默认语言
      if (locale !== 'en') {
        try {
          const fallback = await import(`@/locales/en/${namespace}.json`);
          const data = fallback.default;
          translationCache.set(cacheKey, data);
          return data;
        } catch {
          return {};
        }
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

  const t = (key: string, namespace: string = 'common'): string => {
    if (namespace === 'common') {
      return getNestedValue(translations, key) || key;
    }

    // 对于其他命名空间，尝试从缓存获取
    const cacheKey = `${locale}/${namespace}`;
    if (translationCache.has(cacheKey)) {
      return getNestedValue(translationCache.get(cacheKey), key) || key;
    }

    return key;
  };

  return {
    locale,
    t,
    translations,
    isLoading,
    getTranslations,
    getTranslationsSync,
  };
}

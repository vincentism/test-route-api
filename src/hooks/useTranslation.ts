'use client';

import { Dictionary } from '@/lib/dictionaries';
import { Locale } from '@/lib/i18n';
import { useParams } from 'next/navigation';
import { useMemo } from 'react';


/**
 * 获取嵌套的翻译值
 */
function getNestedValue(dictionary: Dictionary, key: string, params?: Record<string, string>): string {
  const keys = key.split('.');
  let value: any = dictionary;
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key; // 找不到时返回原始键
    }
  }

  if(typeof value === 'string' && params){
    let result = value;
    Object.entries(params).forEach(([key, value]) => {
      result = result.replace(`{${key}}`, value);
    });
    return result;
  }
  
  return value;
}

interface UseTranslationProps {
  dictionary?: Dictionary;
}

/**
 * 客户端翻译 Hook
 * 在客户端组件中使用翻译
 * 
 * @param props.dictionary - 可选的翻译字典（从服务器组件传递）
 * @returns 翻译函数和当前语言
 * 
 * @example
 * ```tsx
 * // 在客户端组件中
 * function ClientComponent({ dictionary }) {
 *   const { t } = useTranslation({ dictionary });
 *   return <div>{t('navigation.home')}</div>;
 * }
 * ```
 * 
 * @remarks
 * 推荐方式：让服务器组件获取翻译并通过 props 传递给客户端组件
 * 这种方式避免了客户端加载翻译文件，提升性能
 */
export function useTranslation(props?: UseTranslationProps) {
  const params = useParams();
  const locale = (params?.locale as Locale) || 'en';
  
  const dictionary = props?.dictionary;

  const t = useMemo(() => {
    return (key: string, params?: Record<string, string>): string => {
      if (dictionary) {
        return getNestedValue(dictionary, key, params);
      }
      // 如果没有提供字典，返回键值（用于开发阶段）
      return key;
    };
  }, [dictionary]);

  return {
    locale,
    t,
  };
}

/**
 * 多语言时间格式化工具
 * 根据 locale 自动格式化时间，支持所有项目支持的语言
 */

import { Locale } from './i18n';

/**
 * 将简单的 locale 代码映射到标准的 BCP 47 locale 标识符
 * 这样可以确保日期格式化使用正确的地区格式
 */
const localeMap: Record<string, string> = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
  pt: 'pt-PT',
  ru: 'ru-RU',
  pl: 'pl-PL',
  tr: 'tr-TR',
  th: 'th-TH',
  vi: 'vi-VN',
  ar: 'ar-SA',
  bg: 'bg-BG',
  cs: 'cs-CZ',
  da: 'da-DK',
  el: 'el-GR',
  he: 'he-IL',
  hr: 'hr-HR',
  hu: 'hu-HU',
  nl: 'nl-NL',
  no: 'no-NO',
  ro: 'ro-RO',
  uk: 'uk-UA',
};

/**
 * 格式化日期（仅日期，不包含时间）
 * @param timestamp 时间戳（毫秒）
 * @param locale 语言代码，默认为 'en'
 * @param options 格式化选项
 * @returns 格式化后的日期字符串
 */
export function formatDate(
  timestamp: number,
  locale: string | Locale = 'en',
  options?: Intl.DateTimeFormatOptions
): string {
  const date = new Date(Number(timestamp));
  const standardLocale = localeMap[locale] || locale || 'en-US';
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  };

  try {
    return date.toLocaleDateString(standardLocale, defaultOptions);
  } catch (error) {
    // 如果格式化失败，回退到通用格式
    console.warn(`Failed to format date with locale ${standardLocale}, using fallback`);
    return date.toLocaleDateString('en-US', defaultOptions);
  }
}

/**
 * 格式化日期和时间
 * @param timestamp 时间戳（毫秒）
 * @param locale 语言代码，默认为 'en'
 * @param options 格式化选项
 * @returns 格式化后的日期时间字符串
 */
export function formatDateTime(
  timestamp: number,
  locale: string | Locale = 'en',
  options?: Intl.DateTimeFormatOptions
): string {
  const date = new Date(Number(timestamp));
  const standardLocale = localeMap[locale] || locale || 'en-US';
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    ...options,
  };

  try {
    return date.toLocaleString(standardLocale, defaultOptions);
  } catch (error) {
    // 如果格式化失败，回退到通用格式
    console.warn(`Failed to format datetime with locale ${standardLocale}, using fallback`);
    return date.toLocaleString('en-US', defaultOptions);
  }
}

/**
 * 格式化时间（仅时间，不包含日期）
 * @param timestamp 时间戳（毫秒）
 * @param locale 语言代码，默认为 'en'
 * @param options 格式化选项
 * @returns 格式化后的时间字符串
 */
export function formatTime(
  timestamp: number,
  locale: string | Locale = 'en',
  options?: Intl.DateTimeFormatOptions
): string {
  const date = new Date(Number(timestamp));
  const standardLocale = localeMap[locale] || locale || 'en-US';
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    ...options,
  };

  try {
    return date.toLocaleTimeString(standardLocale, defaultOptions);
  } catch (error) {
    // 如果格式化失败，回退到通用格式
    console.warn(`Failed to format time with locale ${standardLocale}, using fallback`);
    return date.toLocaleTimeString('en-US', defaultOptions);
  }
}


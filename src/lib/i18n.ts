// 默认语言列表（作为后备）- 包含所有支持的语言
const defaultLocales = [
  'en', 'pl', 'de', 'fr', 'es', 'it', 'pt', 'ru',
  'ar', 'bg', 'cs', 'da', 'el', 'he', 'hr', 'hu',
  'nl', 'no', 'ro', 'th', 'tr', 'uk', 'vi'
] as const;
export type Locale = typeof defaultLocales[number];

// 动态获取支持的语言列表
let supportedLocales: string[] = [...defaultLocales];
let defaultLocale: Locale = 'en';

// 从 config-service 更新语言配置
export function updateLocaleConfig(langList: Array<{ lang: string, name: string }>) {
  if (langList && langList.length > 0) {
    supportedLocales = langList.map(item => item.lang);
    // 确保默认语言在支持的语言列表中
    const firstLang = langList[0].lang;
    if (defaultLocales.includes(firstLang as Locale)) {
      defaultLocale = firstLang as Locale;
    } else {
      // 如果第一个语言不在默认列表中，使用第一个默认语言
      defaultLocale = defaultLocales[0];
    }
  }
}

// 获取当前支持的语言列表
export function getSupportedLocales(): string[] {
  return supportedLocales;
}

// 获取默认语言
export function getDefaultLocale(): Locale {
  return defaultLocale;
}

// 根据语言代码获取对应的国家代码
export function getCountryByLocale(locale: string): string {
  if (isValidLocale(locale)) {
    return localeCountries[locale as Locale];
  }
  return localeCountries[defaultLocale];
}

// 语言显示名称映射（完整版）
export const localeNames: Record<Locale, string> = {
  en: 'English',
  pl: 'Polski',
  de: 'Deutsch',
  fr: 'Français',
  es: 'Español',
  it: 'Italiano',
  pt: 'Português',
  ru: 'Русский',
  ar: 'العربية',
  bg: 'Български',
  cs: 'Čeština',
  da: 'Dansk',
  el: 'Ελληνικά',
  he: 'עברית',
  hr: 'Hrvatski',
  hu: 'Magyar',
  nl: 'Nederlands',
  no: 'Norsk',
  ro: 'Română',
  th: 'ไทย',
  tr: 'Türkçe',
  uk: 'Українська',
  vi: 'Tiếng Việt',
};

// 语言对应的国家/地区代码（完整版）
export const localeCountries: Record<Locale, string> = {
  en: 'US',
  pl: 'PL',
  de: 'DE',
  fr: 'FR',
  es: 'ES',
  it: 'IT',
  pt: 'PT',
  ru: 'RU',
  ar: 'SA',      // Saudi Arabia
  bg: 'BG',      // Bulgaria
  cs: 'CZ',      // Czech Republic
  da: 'DK',      // Denmark
  el: 'GR',      // Greece
  he: 'IL',      // Israel
  hr: 'HR',      // Croatia
  hu: 'HU',      // Hungary
  nl: 'NL',      // Netherlands
  no: 'NO',      // Norway
  ro: 'RO',      // Romania
  th: 'TH',      // Thailand
  tr: 'TR',      // Turkey
  uk: 'UA',      // Ukraine
  vi: 'VN',      // Vietnam
};

// 检测用户偏好的语言
export function detectUserLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return getDefaultLocale();

  // 解析 Accept-Language 头
  const languages = acceptLanguage
    .split(',')
    .map(lang => {
      const [locale, qValue] = lang.trim().split(';q=');
      return {
        locale: locale.split('-')[0], // 只取语言代码，忽略地区
        quality: qValue ? parseFloat(qValue) : 1.0
      };
    })
    .sort((a, b) => b.quality - a.quality);

  // 查找支持的语言
  for (const { locale } of languages) {
    if (getSupportedLocales().includes(locale)) {
      return locale as Locale;
    }
  }

  return getDefaultLocale();
}

// 验证语言代码是否有效
export function isValidLocale(locale: string): locale is Locale {
  return getSupportedLocales().includes(locale);
}

// 获取语言对应的RTL支持
export const rtlLocales: string[] = ['ar', 'he', 'fa']; // 如果需要支持阿拉伯语等
export function isRTL(locale: Locale): boolean {
  return rtlLocales.includes(locale);
}

// 初始化语言配置（在应用启动时调用）
export async function initializeLocaleConfig() {
  try {
    const { configService } = await import('./config-service');
    const config = await configService.getConfig();
    updateLocaleConfig(config.langList);
  } catch (error) {
    console.error('Failed to initialize locale config:', error);
    // 使用默认配置
  }
}

'use client';

import { getSupportedLocales, Locale, localeNames } from '@/lib/i18n';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

interface LanguageSwitcherProps {
  currentLocale: Locale;
  className?: string;
}

export default function LanguageSwitcher({ currentLocale, className = '' }: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const handleLanguageChange = (newLocale: Locale) => {
    // 替换当前路径中的语言代码
    const newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
    router.push(newPath);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
      >
        <span className="text-sm font-medium">{localeNames[currentLocale]}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="py-1">
            {getSupportedLocales().map((locale) => (
              <button
                key={locale}
                onClick={() => handleLanguageChange(locale as Locale)}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors ${locale === currentLocale ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                  }`}
              >
                {localeNames[locale as Locale]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

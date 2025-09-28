'use client';

import { useTranslation } from '@/hooks/useTranslation';
import { getSupportedLocales, Locale, localeNames } from '@/lib/i18n';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface MobileLanguageModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentLocale: Locale;
}

export default function MobileLanguageModal({ isOpen, onClose, currentLocale }: MobileLanguageModalProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { t } = useTranslation();

    const handleLanguageChange = (newLocale: Locale) => {
        // 替换当前路径中的语言代码
        const newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
        router.push(newPath);
        onClose();
    };

    // 阻止背景滚动
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* 背景遮罩 */}
            <div
                className="absolute inset-0 bg-black bg-opacity-50"
                onClick={onClose}
            />

            {/* 模态框内容 */}
            <div className="relative bg-white rounded-2xl mx-4 w-full max-w-sm shadow-2xl">
                {/* 标题栏 */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">{t('language.select')}</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* 语言列表 */}
                <div className="p-2">
                    {getSupportedLocales().map((locale) => (
                        <button
                            key={locale}
                            onClick={() => handleLanguageChange(locale as Locale)}
                            className={`w-full text-left px-4 py-4 text-lg hover:bg-gray-50 transition-colors rounded-lg ${locale === currentLocale ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <span>{localeNames[locale as Locale]}</span>
                                {locale === currentLocale && (
                                    <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

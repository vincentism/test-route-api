'use client';

import Icon from '@/components/common/Icon';
import { useDrawerSwipe } from '@/hooks/useDrawerSwipe';
import { useTranslation } from '@/hooks/useTranslation';
import { LangList } from '@/types/api';
import { usePathname, useRouter } from 'next/navigation';

interface MobileLanguageDrawerProps {
    open: boolean;
    onClose: () => void;
    currentLocale: string;
    languageList?: LangList[];
}

/**
 * 移动端语言选择抽屉 - 从底部向上滑出
 * 支持拖动手势关闭（仅在拖动条区域）
 */
export default function MobileLanguageDrawer({
    open,
    onClose,
    currentLocale,
    languageList = []
}: MobileLanguageDrawerProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { t } = useTranslation();

    // 使用拖动手势 Hook
    const { isDragging, dragOffset, drawerRef, handleRef } = useDrawerSwipe({
        threshold: 100,
        onClose,
        isOpen: open
    });

    const handleLanguageChange = (newLocale: string) => {
        const newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
        router.push(newPath);
        onClose();
    };

    return (
        <>
            {/* 遮罩层 */}
            <div
                className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                onClick={onClose}
            />

            {/* 抽屉内容 */}
            <div
                ref={drawerRef}
                className={`fixed left-0 right-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[70vh] flex flex-col transition-transform ${isDragging ? 'duration-50' : 'duration-300'
                    }`}
                style={{
                    transform: open
                        ? `translateY(${dragOffset}px)`
                        : 'translateY(100%)'
                }}
            >
                {/* 拖动区域和拖动条 - 只有这里触发拖拽 */}
                <div
                    ref={handleRef}
                    className="pt-[1rem] pb-[0.5rem] cursor-grab active:cursor-grabbing"
                >
                    <div className="h-[0.25rem] w-[2rem] bg-gray-300 rounded-full mx-auto" />
                </div>

                {/* 标题 */}
                <div className="flex items-center justify-between px-[1.25rem] py-[1rem] border-b border-gray-100">
                    <h2 className="text-[1.35rem] font-semibold text-gray-900">
                        {t('language.select')}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-[0.625rem] hover:bg-gray-100 rounded-full transition-colors flex items-center justify-center"
                    >
                        <Icon name="close" size={20} />
                    </button>
                </div>

                {/* 语言列表 - 可滚动，不触发拖拽 */}
                <div className="overflow-y-auto flex-1">
                    <div className="p-[1.25rem]">
                        {languageList.map((language) => (
                            <button
                                key={language.lang}
                                onClick={() => handleLanguageChange(language.lang)}
                                className={`w-full text-center px-[1.25rem] py-[1rem] text-base transition-all duration-200 rounded-xl mb-[0.5rem] ${language.lang === currentLocale
                                    ? 'bg-pink-50 text-pink-600 font-semibold ring-2 ring-pink-200'
                                    : 'text-gray-700 hover:bg-gray-50 active:bg-gray-100'
                                    }`}
                            >
                                <div className="flex items-center justify-center">
                                    <span className='text-[1.2rem]'>{language.name}</span>
                                    {language.lang === currentLocale && (
                                        <svg className="w-5 h-5 ml-2 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* 底部安全区域 */}
                <div className="h-4" />
            </div>
        </>
    );
}

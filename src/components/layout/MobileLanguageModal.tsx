'use client';

import Icon from '@/components/common/Icon';
import { useDrawerSwipe } from '@/hooks/useDrawerSwipe';
import { useTranslation } from '@/hooks/useTranslation';
import { LangList } from '@/types/api';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { isRTL } from '@/lib/util';
import { Dictionary } from '@/lib/dictionaries';

interface MobileLanguageDrawerProps {
    open: boolean;
    onClose: () => void;
    currentLocale: string;
    languageList?: LangList[];
    dictionary?: Dictionary;
}

/**
 * 移动端语言选择抽屉 - 精致专业版
 * - 使用品牌主题色渐变
 * - Next.js Link 支持 SEO
 * - 精细到 0.1rem 的间距设计
 * - 流畅的交互动画
 * - 支持拖动手势关闭
 */
export default function MobileLanguageDrawer({
    open,
    onClose,
    currentLocale,
    languageList = [],
    dictionary
}: MobileLanguageDrawerProps) {
    const pathname = usePathname();
    const { t } = useTranslation({ dictionary });

    // 使用拖动手势 Hook
    const { isDragging, dragOffset, drawerRef, handleRef } = useDrawerSwipe({
        threshold: 100,
        onClose,
        isOpen: open
    });

    // 生成语言切换链接
    const getLanguageLink = (newLocale: string) => {
        return pathname.replace(`/${currentLocale}`, `/${newLocale}`);
    };

    const handleLinkClick = (locale: string) => {
        // 切换前先更新前端 dir/lang，避免等待完整刷新
        const rtl = isRTL(locale as any);
        if (typeof document !== 'undefined') {
            document.documentElement.setAttribute('dir', rtl ? 'rtl' : 'ltr');
            document.documentElement.setAttribute('lang', locale);
        }
        onClose();
    };

    return (
        <>
            {/* 遮罩层 - 渐变背景 */}
            <div
                className={`fixed inset-0 z-50 bg-gradient-to-b from-black/60 via-black/50 to-black/40 backdrop-blur-[0.2rem] transition-opacity duration-300 ${
                    open ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
            />

            {/* 抽屉内容 - 精致设计 */}
            <div
                ref={drawerRef}
                className={`fixed left-0 right-0 bottom-0 z-50 bg-white dark:bg-[#1A1A1A] rounded-t-[2rem] shadow-[0_-0.4rem_2.4rem_rgba(0,0,0,0.12)] max-h-[75vh] flex flex-col transition-transform ${
                    isDragging ? 'duration-50' : 'duration-300 ease-out'
                }`}
                style={{
                    transform: open
                        ? `translateY(${dragOffset}px)`
                        : 'translateY(100%)'
                }}
            >
                {/* 拖动区域 - 精致的拖动条 */}
                <div
                    ref={handleRef}
                    className="pt-[1.2rem] pb-[0.8rem] cursor-grab active:cursor-grabbing flex items-center justify-center"
                >
                    <div className="h-[0.4rem] w-[3.6rem] bg-gradient-to-r from-[var(--color-primary)]/20 via-[var(--color-primary)]/40 to-[var(--color-primary)]/20 rounded-full" />
                </div>

                {/* 标题栏 - 使用主题色渐变 */}
                <div className="relative px-[2rem] py-[1.4rem] border-b border-gray-100 dark:border-gray-800">
                    {/* 渐变装饰线 */}
                    <div className="absolute left-0 right-0 bottom-0 h-[0.2rem] bg-gradient-to-r from-transparent via-[var(--color-primary)]/20 to-transparent" />
                    
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-[1rem]">
                            {/* 图标装饰 */}
                            <div className="w-[3.2rem] h-[3.2rem] rounded-[1rem] bg-gradient-to-br from-[var(--color-primary)]/10 to-[var(--color-primary-light)]/10 flex items-center justify-center">
                                <Icon name="language" size="1.8rem" className="text-[var(--color-primary)]" />
                            </div>
                            <h2 className="text-[1.6rem] font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] bg-clip-text text-transparent">
                                {t('language.select')}
                            </h2>
                        </div>
                        
                        {/* 关闭按钮 */}
                        <button
                            onClick={onClose}
                            className="w-[3.2rem] h-[3.2rem] flex items-center justify-center rounded-[1rem] hover:bg-gray-100 dark:hover:bg-gray-800 active:scale-95 transition-all duration-200"
                            aria-label="Close"
                        >
                            <Icon name="close" size="2rem" className="text-gray-600 dark:text-gray-400" />
                        </button>
                    </div>
                </div>

                {/* 语言列表 - 精致的卡片设计 */}
                <div className="overflow-y-auto flex-1 px-[1.6rem] pt-[1.2rem] pb-[calc(1.2rem+env(safe-area-inset-bottom,0px))]">
                    <div className="space-y-[0.8rem]">
                        {languageList.map((language) => {
                            const isActive = language.lang === currentLocale;
                            const languageLink = getLanguageLink(language.lang);
                            
                            return (
                                <Link
                                    key={language.lang}
                                    href={languageLink}
                                    onClick={() => handleLinkClick(language.lang)}
                                    className={`
                                        group relative block w-full px-[1.8rem] py-[1.4rem] rounded-[1.2rem] 
                                        transition-all duration-300 ease-out
                                        ${isActive 
                                            ? 'bg-gradient-to-r from-[var(--color-primary)]/8 via-[var(--color-primary-light)]/8 to-[var(--color-primary)]/8 shadow-[0_0.2rem_1.2rem_rgba(199,74,252,0.12)]' 
                                            : 'bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 hover:shadow-[0_0.2rem_0.8rem_rgba(0,0,0,0.06)]'
                                        }
                                        active:scale-[0.98]
                                    `}
                                >
                                    {/* 激活状态的渐变边框 */}
                                    {isActive && (
                                        <div className="absolute inset-0 rounded-[1.2rem] bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-primary-light)] to-[var(--color-primary)] opacity-20 blur-[0.1rem]" />
                                    )}
                                    
                                    <div className="relative flex items-center justify-between">
                                        {/* 语言名称 */}
                                        <div className="flex items-center gap-[1.2rem]">
                                            {/* 语言图标/标记 */}
                                            <div className={`
                                                w-[0.6rem] h-[0.6rem] rounded-full transition-all duration-300
                                                ${isActive 
                                                    ? 'bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] shadow-[0_0_0.8rem_rgba(199,74,252,0.4)]' 
                                                    : 'bg-gray-300 dark:bg-gray-600 group-hover:bg-gray-400'
                                                }
                                            `} />
                                            
                                            <span className={`
                                                text-[1.5rem] font-medium transition-all duration-300
                                                ${isActive 
                                                    ? 'bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] bg-clip-text text-transparent font-semibold' 
                                                    : 'text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white'
                                                }
                                            `}>
                                                {language.name}
                                            </span>
                                        </div>
                                        
                                        {/* 选中图标 */}
                                        {isActive && (
                                            <div className="flex items-center gap-[0.8rem]">
                                                {/* 动画圆环 */}
                                                <div className="relative w-[2.4rem] h-[2.4rem]">
                                                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] opacity-20 animate-ping" />
                                                    <div className="relative w-full h-full rounded-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] flex items-center justify-center">
                                                        <svg 
                                                            className="w-[1.4rem] h-[1.4rem] text-white" 
                                                            fill="none" 
                                                            viewBox="0 0 24 24" 
                                                            stroke="currentColor" 
                                                            strokeWidth={3}
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        
                                        {/* 未选中时的箭头提示 */}
                                        {!isActive && (
                                            <Icon 
                                                name="arrowRight" 
                                                size="1.6rem" 
                                                className="text-gray-400 dark:text-gray-600 group-hover:text-[var(--color-primary)] group-hover:translate-x-[0.2rem] transition-all duration-300" 
                                            />
                                        )}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* 底部安全区域 + 装饰 */}
                <div className="h-[2rem] bg-gradient-to-t from-gray-50/50 to-transparent dark:from-gray-900/50" />
            </div>
        </>
    );
}

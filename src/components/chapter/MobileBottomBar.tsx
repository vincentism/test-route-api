"use client";
import Icon from '@/components/common/Icon';
import { ReaderTheme } from '@/hooks/useReadingSettings';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';

interface MobileBottomBarProps {
    visible: boolean;
    currentTheme: ReaderTheme;
    onOpenCatalog: () => void;
    onToggleTheme: () => void;
    onOpenSettings: () => void;
    dictionary?: Dictionary;
}

/**
 * 移动端底部操作栏
 * 主题切换：浅色模式显示月亮图标，暗黑模式显示太阳图标
 * 使用多语言系统
 */
export default function MobileBottomBar({
    visible,
    currentTheme,
    onOpenCatalog,
    onToggleTheme,
    onOpenSettings,
    dictionary
}: MobileBottomBarProps) {
    const { t } = useTranslation({ dictionary });

    // 暗黑模式判断
    const isDarkMode = currentTheme === 'dark';

    return (
        <div className={`fixed bottom-0 left-0 right-0 leading-1 bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-sm border-t border-[#eee] dark:border-[#333] h-[6.4rem] flex items-center justify-around z-60 shadow-[0_-2px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_-2px_12px_rgba(0,0,0,0.3)] transition-transform duration-300 ${visible ? 'translate-y-0' : 'translate-y-full'}`}>
            {/* 目录 - 主功能 */}
            <button
                onClick={onOpenCatalog}
                className="flex flex-col items-center justify-center text-[#333] dark:text-white hover:text-[var(--color-primary)] transition-all active:scale-95 flex-1 h-full relative"
            >
                <div className="relative">
                    <Icon name="menu" size="2.4rem" />
                    {visible && (
                        <div className="absolute -top-[0.4rem] -right-[0.4rem] w-[1.2rem] h-[1.2rem] bg-[var(--color-primary)] rounded-full border-2 border-white dark:border-[#1A1A1A] shadow-md" />
                    )}
                </div>
                <span className="text-[1.2rem] font-medium mt-[0.6rem]">{t('reader.catalog')}</span>
            </button>

            {/* 分割线 */}
            <div className="h-[3.2rem] w-[1px] bg-[#eee] dark:bg-[#333]" />

            {/* 主题切换 - 次要功能 */}
            <button
                onClick={onToggleTheme}
                className="flex flex-col items-center justify-center text-[#666] dark:text-[#999] hover:text-[var(--color-primary)] transition-all active:scale-95 flex-1 h-full"
            >
                {isDarkMode ? (
                    <>
                        <Icon name="sun" size="2.4rem" />
                        <span className="text-[1.2rem] mt-[0.6rem]">{t('reader.dayMode')}</span>
                    </>
                ) : (
                    <>
                        <Icon name="moon" size="2.4rem" />
                        <span className="text-[1.2rem] mt-[0.6rem]">{t('reader.nightMode')}</span>
                    </>
                )}
            </button>

            {/* 分割线 */}
            <div className="h-[3.2rem] w-[1px] bg-[#eee] dark:bg-[#333]" />

            {/* 设置 - 次要功能 */}
            <button
                onClick={onOpenSettings}
                className="flex flex-col items-center justify-center text-[#666] dark:text-[#999] hover:text-[var(--color-primary)] transition-all active:scale-95 flex-1 h-full"
            >
                <Icon name="read" size="2.4rem" />
                <span className="text-[1.2rem] mt-[0.6rem]">{t('reader.settings')}</span>
            </button>
        </div>
    );
}

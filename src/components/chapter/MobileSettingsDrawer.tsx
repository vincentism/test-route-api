"use client";
import { useDrawerSwipe } from '@/hooks/useDrawerSwipe';
import { useReadingSettings } from '@/hooks/useReadingSettings';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';

interface Props {
    open: boolean;
    onClose: () => void;
    bottomBarHeight?: number;
    dictionary?: Dictionary;
}

/**
 * 移动端阅读设置抽屉 - 专业UI设计
 * 紧凑布局：主题色块 + 字体大小在一排，行高和字重选项
 * 使用多语言系统，支持拖动手势关闭（仅在拖动条区域）
 */
export default function MobileSettingsDrawer({ open, onClose, bottomBarHeight = 6.4, dictionary }: Props) {
    const { settings, update, increaseFont, decreaseFont } = useReadingSettings();
    const { t } = useTranslation({ dictionary });

    // 使用拖动手势 Hook
    const { isDragging, dragOffset, drawerRef, handleRef } = useDrawerSwipe({
        threshold: 100,
        onClose,
        isOpen: open
    });

    // 主题配置 - 使用指定的4种颜色，优化背景色搭配
    const themes = [
        { value: 'light', bg: '#FFFFFF', fg: '#1a1a1a' },
        { value: 'green', bg: '#F0F8E8', fg: '#2d4a2d' },
        { value: 'brown', bg: '#F5F1E8', fg: '#4a3728' },
    ] as const;

    return (
        <>
            {/* 遮罩层 */}
            <div
                className={`fixed inset-0 z-30 bg-black/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />

            {/* 抽屉内容 */}
            <div
                ref={drawerRef}
                className={`fixed left-0 right-0 z-50 bg-[#f8f8f8] rounded-t-[1.2rem] shadow-2xl transition-transform ${isDragging ? 'duration-50' : ' duration-300'
                    }`}
                style={{
                    bottom: `${bottomBarHeight}rem`,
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

                {/* 设置内容 - 不触发拖拽 */}
                <div className="px-[1.6rem] pb-[2.5rem] pt-[1rem]">
                    {/* 第一行：主题选择 + 字体大小 */}
                    <div className="flex items-center gap-[1.2rem] mb-[1.6rem]">
                        {/* 主题色块 */}
                        <div className="flex gap-[0.8rem] flex-1">
                            {themes.map((theme) => (
                                <button
                                    key={theme.value}
                                    onClick={() => update({ theme: theme.value })}
                                    className={`flex-1 h-[2.8rem] rounded-[0.8rem] flex items-center justify-center transition-all duration-200 relative ${settings.theme === theme.value
                                        ? 'ring-2 ring-[#C74AFC] ring-offset-2 '
                                        : ''
                                        }`}
                                    style={{
                                        backgroundColor: theme.bg,
                                        color: theme.fg
                                    }}
                                >
                                    <span className="text-xl font-bold">T</span>
                                </button>
                            ))}
                        </div>

                        {/* 字体大小调节 */}
                        <div className="flex items-center gap-[0.8rem] bg-[#eee] rounded-[0.8rem] px-[1.2rem]  min-w-[30vw]">
                            <button
                                onClick={() => decreaseFont(1)}
                                className="w-[2.8rem] h-[2.8rem] flex items-center justify-center text-gray-700 hover:text-[#C74AFC] transition-colors"
                            >
                                <span className="text-lg font-bold">A-</span>
                            </button>
                            <div className=" text-center text-[1.1rem] font-semibold text-gray-700">
                                {settings.fontSizePx}
                            </div>
                            <button
                                onClick={() => increaseFont(1)}
                                className="w-[2.8rem] h-[2.8rem] flex items-center justify-center text-gray-700 hover:text-[#C74AFC] transition-colors"
                            >
                                <span className="text-lg font-bold">A+</span>
                            </button>
                        </div>
                    </div>

                    {/* 行高选项 */}
                    <div className="mb-[1.2rem]">
                        <div className="text-[1.3rem] text-gray-500 mb-[0.8rem] px-[0.4rem]">{t('reader.lineHeight')}</div>
                        <div className="flex gap-[0.8rem]">
                            {([1.5, 1.7, 2.0] as const).map((lh) => (
                                <button
                                    key={lh}
                                    onClick={() => update({ lineHeight: lh })}
                                    className={`flex-1 py-[0.8rem] rounded-[0.8rem] text-[1.1rem] font-medium transition-all duration-200 ${settings.lineHeight === lh
                                        ? 'bg-[#C74AFC] text-white shadow-md'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {lh === 1.5 ? t('reader.lineHeights.tight') : lh === 1.7 ? t('reader.lineHeights.normal') : t('reader.lineHeights.relaxed')}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 字重选项 */}
                    <div>
                        <div className="text-[1.3rem] text-gray-500 mb-[0.8rem] px-[0.4rem]">{t('reader.fontWeight')}</div>
                        <div className="flex gap-[0.8rem]">
                            {(['normal', 'medium', 'semibold'] as const).map((fw) => (
                                <button
                                    key={fw}
                                    onClick={() => update({ fontWeight: fw })}
                                    className={`flex-1 py-[0.8rem] rounded-[0.8rem] text-[1.1rem] font-medium transition-all duration-200 ${settings.fontWeight === fw
                                        ? 'bg-[#C74AFC] text-white shadow-md'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {fw === 'normal' ? t('reader.fontWeights.normal') : fw === 'medium' ? t('reader.fontWeights.medium') : t('reader.fontWeights.semibold')}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

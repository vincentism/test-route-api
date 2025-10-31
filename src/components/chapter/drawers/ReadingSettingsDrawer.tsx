"use client";
import DrawerHeader from '@/components/common/DrawerHeader';
import Icon from '@/components/common/Icon';
import { useReadingSettings } from '@/hooks/useReadingSettings';
import { useTranslation } from '@/hooks/useTranslation';
import { Dictionary } from '@/lib/dictionaries';

interface ReadingSettingsDrawerProps {
    open: boolean;
    onClose: () => void;
    dictionary?: Dictionary;
}

/**
 * PC端阅读设置抽屉组件 - 专业UI设计
 * 直接应用设置到页面，使用多语言系统
 */
export default function ReadingSettingsDrawer({ open, onClose,dictionary }: ReadingSettingsDrawerProps) {
    const { settings, update, increaseFont, decreaseFont, reset } = useReadingSettings();
    const { t } = useTranslation({ dictionary });

    // 主题配置 - 使用指定的4种颜色
    const themes = [
        { value: 'light', label: t('reader.themes.light'), bg: '#FFFFFF', fg: '#1a1a1a' },
        { value: 'green', label: t('reader.themes.green'), bg: '#DEEDD6', fg: '#1a3a1a' },
        { value: 'brown', label: t('reader.themes.brown'), bg: '#D9B887', fg: '#2b1f15' },
        { value: 'dark', label: t('reader.themes.dark'), bg: '#000000', fg: '#e5e5e5' },
    ] as const;

    return (
        <>
            {/* 遮罩层 */}
            <div
                className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />

            {/* 抽屉内容 */}
            <div
                className={`fixed top-0 right-0 bottom-0 z-50 w-[380px] bg-white shadow-xl transition-transform duration-200 ${open ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}
            >
                <DrawerHeader title={t('reader.settings')} onClose={onClose} />

                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                    {/* 字体大小 */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <Icon name="textSize" size={20} className="text-gray-600" />
                            <h3 className="text-base font-semibold text-gray-900">{t('reader.fontSize')}</h3>
                        </div>
                        <div className="flex items-center gap-4 bg-gray-50 rounded-xl p-4">
                            <button
                                onClick={() => decreaseFont(2)}
                                className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)]/10 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={settings.fontSizePx <= 12}
                            >
                                <span className="text-lg font-bold text-gray-700">A-</span>
                            </button>
                            <div className="flex-1 text-center">
                                <div className="text-2xl font-bold text-gray-900">{settings.fontSizePx}px</div>
                                <div className="text-xs text-gray-500 mt-1">{t('reader.currentSize')}</div>
                            </div>
                            <button
                                onClick={() => increaseFont(2)}
                                className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)]/10 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={settings.fontSizePx >= 28}
                            >
                                <span className="text-lg font-bold text-gray-700">A+</span>
                            </button>
                        </div>
                    </div>

                    {/* 主题设置 */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <Icon name="theme" size={20} className="text-gray-600" />
                            <h3 className="text-base font-semibold text-gray-900">{t('reader.theme')}</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {themes.map((theme) => (
                                <button
                                    key={theme.value}
                                    onClick={() => update({ theme: theme.value })}
                                    className={`relative p-4 rounded-xl border-2 transition-all duration-200 ${settings.theme === theme.value
                                        ? 'border-[var(--color-primary)] ring-2 ring-[var(--color-primary-light)]/30 scale-105'
                                        : 'border-gray-200 hover:border-[var(--color-primary-light)] hover:scale-105'
                                        }`}
                                >
                                    {/* 色块预览 */}
                                    <div
                                        className="w-full h-16 rounded-lg mb-3 flex items-center justify-center border border-gray-200"
                                        style={{ backgroundColor: theme.bg, color: theme.fg }}
                                    >
                                        <span className="text-2xl font-bold">T</span>
                                    </div>
                                    {/* 标签 */}
                                    <div className="text-sm font-medium text-gray-700 text-center">
                                        {theme.label}
                                    </div>
                                    {/* 选中标识 */}
                                    {settings.theme === theme.value && (
                                        <div className="absolute top-2 right-2 w-5 h-5 bg-[var(--color-primary)] rounded-full flex items-center justify-center">
                                            <Icon name="check" size={12} color="white" />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 行高设置 */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <Icon name="lineHeight" size={20} className="text-gray-600" />
                            <h3 className="text-base font-semibold text-gray-900">{t('reader.lineHeight')}</h3>
                        </div>
                        <div className="flex gap-3">
                            {([1.5, 1.7, 2.0] as const).map((lh) => (
                                <button
                                    key={lh}
                                    onClick={() => update({ lineHeight: lh })}
                                    className={`flex-1 py-3 rounded-xl border-2 transition-all duration-200 ${settings.lineHeight === lh
                                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)]/10 text-[var(--color-primary-dark)]'
                                        : 'border-gray-200 bg-white text-gray-700 hover:border-[var(--color-primary-light)] hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="text-sm font-semibold mb-1">
                                        {lh === 1.5 ? t('reader.lineHeights.tight') : lh === 1.7 ? t('reader.lineHeights.normal') : t('reader.lineHeights.relaxed')}
                                    </div>
                                    <div className="text-xs text-gray-500">{lh}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 字重设置 */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <Icon name="fontWeight" size={20} className="text-gray-600" />
                            <h3 className="text-base font-semibold text-gray-900">{t('reader.fontWeight')}</h3>
                        </div>
                        <div className="flex gap-3">
                            {(['normal', 'medium', 'semibold'] as const).map((fw) => (
                                <button
                                    key={fw}
                                    onClick={() => update({ fontWeight: fw })}
                                    className={`flex-1 py-3 rounded-xl border-2 transition-all duration-200 ${settings.fontWeight === fw
                                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)]/10 text-[var(--color-primary-dark)]'
                                        : 'border-gray-200 bg-white text-gray-700 hover:border-[var(--color-primary-light)] hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="text-sm font-semibold">
                                        {fw === 'normal' ? t('reader.fontWeights.normal') : fw === 'medium' ? t('reader.fontWeights.medium') : t('reader.fontWeights.semibold')}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 底部重置按钮 */}
                <div className="p-6 border-t border-gray-200 bg-gray-50">
                    <button
                        onClick={reset}
                        className="w-full py-3 px-4 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)]/10 hover:text-[var(--color-primary-dark)] transition-all duration-200 active:scale-95"
                    >
                        {t('reader.reset')}
                    </button>
                </div>
            </div>
        </>
    );
}

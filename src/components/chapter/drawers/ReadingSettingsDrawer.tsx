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

    // 主题配置 - 使用指定的4种颜色，优化背景色搭配
    const themes = [
        { value: 'light', label: t('reader.themes.light'), bg: '#FFFFFF', fg: '#1a1a1a' },
        { value: 'green', label: t('reader.themes.green'), bg: '#F0F8E8', fg: '#2d4a2d' },
        { value: 'brown', label: t('reader.themes.brown'), bg: '#F5F1E8', fg: '#4a3728' },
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
                className={`fixed top-0 right-0 bottom-0 z-50 w-[400px] bg-gradient-to-br from-slate-50 via-white to-slate-50 shadow-2xl transition-transform duration-300 ease-out ${open ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}
            >
                <DrawerHeader title={t('reader.settings')} onClose={onClose} />

                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
                    {/* 字体大小 */}
                    <section className="bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-6 shadow-sm">
                        <header className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center">
                                <Icon name="textSize" size={16} className="text-[var(--color-primary)]" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                                    {t('reader.fontSize')}
                                </h3>
                            </div>
                        </header>
                        <div className="flex items-center gap-4 bg-gradient-to-r from-slate-50 to-white rounded-xl p-6 border border-slate-200/60">
                            <button
                                onClick={() => decreaseFont(1)}
                                className="w-12 h-12 flex items-center justify-center bg-white border-2 border-slate-200 rounded-xl hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5 hover:scale-105 transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                disabled={settings.fontSizePx <= 12}
                            >
                                <span className="text-lg font-bold text-slate-700">A-</span>
                            </button>
                            <div className="flex-1 text-center">
                                <div className="text-3xl font-bold text-slate-900">{settings.fontSizePx}px</div>
                                <div className="text-xs text-slate-500 mt-1">{t('reader.currentSize')}</div>
                            </div>
                            <button
                                onClick={() => increaseFont(1)}
                                className="w-12 h-12 flex items-center justify-center bg-white border-2 border-slate-200 rounded-xl hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5 hover:scale-105 transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                disabled={settings.fontSizePx >= 28}
                            >
                                <span className="text-lg font-bold text-slate-700">A+</span>
                            </button>
                        </div>
                    </section>

                    {/* 主题设置 */}
                    <section className="bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-6 shadow-sm">
                        <header className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center">
                                <Icon name="theme" size={16} className="text-[var(--color-primary)]" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                                    {t('reader.theme')}
                                </h3>
                            </div>
                        </header>
                        <div className="grid grid-cols-2 gap-4">
                            {themes.map((theme) => (
                                <button
                                    key={theme.value}
                                    onClick={() => update({ theme: theme.value })}
                                    className={`group relative p-5 rounded-xl border-2 transition-all duration-300 ease-out ${settings.theme === theme.value
                                        ? 'border-[var(--color-primary)]/60 ring-4 ring-[var(--color-primary)]/10 scale-105 shadow-lg shadow-[var(--color-primary)]/20'
                                        : 'border-slate-200 hover:border-[var(--color-primary)]/40 hover:scale-105 hover:shadow-md'
                                        }`}
                                >
                                    {/* 色块预览 */}
                                    <div
                                        className="w-full h-16 rounded-lg mb-4 flex items-center justify-center border border-slate-200/60 shadow-sm"
                                        style={{ backgroundColor: theme.bg, color: theme.fg }}
                                    >
                                        <span className="text-2xl font-bold">Aa</span>
                                    </div>
                                    {/* 标签 */}
                                    <div className="text-sm font-semibold text-slate-700 text-center">
                                        {theme.label}
                                    </div>
                                    {/* 选中标识 */}
                                    {settings.theme === theme.value && (
                                        <div className="absolute top-3 right-3 w-6 h-6 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full flex items-center justify-center shadow-md">
                                            <Icon name="check" size={12} color="white" />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* 行高设置 */}
                    <section className="bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-6 shadow-sm">
                        <header className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center">
                                <Icon name="lineHeight" size={16} className="text-[var(--color-primary)]" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                                    {t('reader.lineHeight')}
                                </h3>
                            </div>
                        </header>
                        <div className="flex gap-3">
                            {([1.5, 1.7, 2.0] as const).map((lh) => (
                                <button
                                    key={lh}
                                    onClick={() => update({ lineHeight: lh })}
                                    className={`flex-1 py-4 rounded-xl border-2 transition-all duration-300 ease-out hover:scale-105 ${settings.lineHeight === lh
                                        ? 'border-[var(--color-primary)]/60 bg-gradient-to-br from-[var(--color-primary)]/10 to-[var(--color-primary-light)]/10 text-[var(--color-primary-dark)] shadow-md shadow-[var(--color-primary)]/10'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5'
                                        }`}
                                >
                                    <div className="text-sm font-semibold mb-1">
                                        {lh === 1.5 ? t('reader.lineHeights.tight') : lh === 1.7 ? t('reader.lineHeights.normal') : t('reader.lineHeights.relaxed')}
                                    </div>
                                    <div className="text-xs text-slate-500">{lh}</div>
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* 字重设置 */}
                    <section className="bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/60 p-6 shadow-sm">
                        <header className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center">
                                <Icon name="fontWeight" size={16} className="text-[var(--color-primary)]" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-light)] rounded-full"></div>
                                    {t('reader.fontWeight')}
                                </h3>
                            </div>
                        </header>
                        <div className="flex gap-3">
                            {(['normal', 'medium', 'semibold'] as const).map((fw) => (
                                <button
                                    key={fw}
                                    onClick={() => update({ fontWeight: fw })}
                                    className={`flex-1 py-4 rounded-xl border-2 transition-all duration-300 ease-out hover:scale-105 ${settings.fontWeight === fw
                                        ? 'border-[var(--color-primary)]/60 bg-gradient-to-br from-[var(--color-primary)]/10 to-[var(--color-primary-light)]/10 text-[var(--color-primary-dark)] shadow-md shadow-[var(--color-primary)]/10'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5'
                                        }`}
                                >
                                    <div className="text-sm font-semibold">
                                        {fw === 'normal' ? t('reader.fontWeights.normal') : fw === 'medium' ? t('reader.fontWeights.medium') : t('reader.fontWeights.semibold')}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </section>
                </div>

                {/* 底部重置按钮 */}
                <div className="p-6 border-t border-slate-200/60 bg-gradient-to-r from-slate-50/50 to-white/50 backdrop-blur-sm">
                    <button
                        onClick={reset}
                        className="w-full py-4 px-6 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5 hover:text-[var(--color-primary-dark)] hover:scale-105 transition-all duration-300 ease-out active:scale-95 shadow-sm"
                    >
                        <div className="flex items-center justify-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            <span>{t('reader.reset')}</span>
                        </div>
                    </button>
                </div>
            </div>
        </>
    );
}

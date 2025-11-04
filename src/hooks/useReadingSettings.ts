"use client";
import { useEffect, useState } from 'react';

export type ReaderTheme = 'light' | 'green' | 'brown' | 'dark';
export type LineHeightValue = 1.5 | 1.7 | 2.0;

export interface ReaderSettings {
    fontSizePx: number; // absolute px for precise +/- control
    lineHeight: LineHeightValue; // 1.5, 1.7, 2.0
    theme: ReaderTheme;
    fontWeight: 'normal' | 'medium' | 'semibold';
}

const DEFAULT_SETTINGS: ReaderSettings = {
    fontSizePx: 16,
    lineHeight: 1.7,
    theme: 'light',
    fontWeight: 'normal'
};

const STORAGE_KEY = 'readingSettings';

export function useReadingSettings() {
    let defaultLocalSettings: Partial<ReaderSettings> | null = null;
    try {
        if (typeof window !== 'undefined') {
            const localSettings = localStorage.getItem(STORAGE_KEY);
            if (localSettings) {
                defaultLocalSettings = JSON.parse(localSettings) as Partial<ReaderSettings>;
            } else {
                defaultLocalSettings = DEFAULT_SETTINGS;
            }
        }
    } catch {
        defaultLocalSettings = DEFAULT_SETTINGS;
    }
    const [settings, setSettings] = useState<ReaderSettings>(defaultLocalSettings as ReaderSettings);


    // apply to document root as CSS variables for live updates
    useEffect(() => {
        const root = document.documentElement;
        root.style.setProperty('--reader-font-size', `${settings.fontSizePx}px`);
        root.style.setProperty('--reader-line-height', String(settings.lineHeight));

        // font weight mapping
        const fontWeightMap = {
            normal: '400',
            medium: '500',
            semibold: '600'
        };
        root.style.setProperty('--reader-font-weight', fontWeightMap[settings.fontWeight]);

        // theme colors - 优化背景色搭配，更舒适的阅读体验
        const themeToColors: Record<ReaderTheme, { bg: string; fg: string; cardBg: string; border: string }> = {
            light: { bg: '#FFFFFF', fg: '#1a1a1a', cardBg: '#f8f8f8', border: '#e5e5e5' },
            green: { bg: '#F0F8E8', fg: '#2d4a2d', cardBg: '#e8f4e0', border: '#d0e8c8' },
            brown: { bg: '#F5F1E8', fg: '#4a3728', cardBg: '#f0ebe0', border: '#e8ddd0' },
            dark: { bg: '#000000', fg: '#e5e5e5', cardBg: '#1a1a1a', border: '#333333' }
        };
        const { bg, fg, cardBg, border } = themeToColors[settings.theme];
        root.style.setProperty('--reader-bg', bg);
        root.style.setProperty('--reader-fg', fg);
        root.style.setProperty('--reader-card-bg', cardBg);
        root.style.setProperty('--reader-border', border);

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch { }
    }, [settings]);

    const increaseFont = (delta = 1) => setSettings(s => ({ ...s, fontSizePx: Math.max(12, Math.min(28, s.fontSizePx + delta)) }));
    const decreaseFont = (delta = 1) => setSettings(s => ({ ...s, fontSizePx: Math.max(12, Math.min(28, s.fontSizePx - delta)) }));

    const update = (partial: Partial<ReaderSettings>) => setSettings(s => ({ ...s, ...partial }));
    const reset = () => setSettings(DEFAULT_SETTINGS);

    return { settings, update, increaseFont, decreaseFont, reset };
}



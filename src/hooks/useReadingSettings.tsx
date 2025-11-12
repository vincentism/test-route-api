"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
    DEFAULT_SETTINGS,
    ReaderSettings,
    READER_SETTINGS_COOKIE,
    normalizeReaderSettings,
    serializeReaderSettings,
} from '@/lib/reader-settings';

interface ReaderSettingsContextValue {
    settings: ReaderSettings;
    update: (partial: Partial<ReaderSettings>) => void;
    increaseFont: (delta?: number) => void;
    decreaseFont: (delta?: number) => void;
    reset: () => void;
}

const ReaderSettingsContext = createContext<ReaderSettingsContextValue | null>(null);

interface ReaderSettingsProviderProps {
    initialSettings?: ReaderSettings;
    children: ReactNode;
}

const fontWeightMap: Record<ReaderSettings['fontWeight'], string> = {
    normal: '400',
    medium: '500',
    semibold: '600',
};

const themeToColors: Record<ReaderSettings['theme'], { bg: string; fg: string; cardBg: string; border: string }> = {
    light: { bg: '#FFFFFF', fg: '#1a1a1a', cardBg: '#f8f8f8', border: '#e5e5e5' },
    green: { bg: '#F0F8E8', fg: '#2d4a2d', cardBg: '#e8f4e0', border: '#d0e8c8' },
    brown: { bg: '#F5F1E8', fg: '#4a3728', cardBg: '#f0ebe0', border: '#e8ddd0' },
    dark: { bg: '#000000', fg: '#e5e5e5', cardBg: '#1a1a1a', border: '#333333' },
};

const clampFontSize = (value: number) => Math.min(Math.max(value, 12), 28);

function persistSettings(settings: ReaderSettings) {
    if (typeof document === 'undefined') {
        return;
    }

    try {
        const cookieValue = serializeReaderSettings(settings);
        const maxAge = 60 * 60 * 24 * 365; // 1 year
        document.cookie = `${READER_SETTINGS_COOKIE}=${cookieValue}; path=/; max-age=${maxAge}; SameSite=Lax`;
    } catch {
        // ignore cookie write errors
    }
}

function buildCssVariables(settings: ReaderSettings) {
    const { bg, fg, cardBg, border } = themeToColors[settings.theme];
    return `:root { --reader-font-size: ${settings.fontSizePx}px; --reader-line-height: ${settings.lineHeight}; --reader-font-weight: ${fontWeightMap[settings.fontWeight]}; --reader-bg: ${bg}; --reader-fg: ${fg}; --reader-card-bg: ${cardBg}; --reader-border: ${border}; }`;
}

function ReaderSettingsStyle({ settings }: { settings: ReaderSettings }) {
    const css = useMemo(() => buildCssVariables(settings), [settings]);
    // eslint-disable-next-line react/no-danger
    return <style data-reader-settings="" dangerouslySetInnerHTML={{ __html: css }} />;
}

export function ReaderSettingsProvider({ initialSettings, children }: ReaderSettingsProviderProps) {
    const [settings, setSettings] = useState<ReaderSettings>(() => normalizeReaderSettings(initialSettings ?? DEFAULT_SETTINGS));

    useEffect(() => {
        persistSettings(settings);
    }, [settings]);

    const update = useCallback((partial: Partial<ReaderSettings>) => {
        setSettings(prev => normalizeReaderSettings({ ...prev, ...partial }));
    }, []);

    const increaseFont = useCallback((delta = 1) => {
        setSettings(prev => ({ ...prev, fontSizePx: clampFontSize(prev.fontSizePx + delta) }));
    }, []);

    const decreaseFont = useCallback((delta = 1) => {
        setSettings(prev => ({ ...prev, fontSizePx: clampFontSize(prev.fontSizePx - delta) }));
    }, []);

    const reset = useCallback(() => {
        setSettings(DEFAULT_SETTINGS);
    }, []);

    const value = useMemo<ReaderSettingsContextValue>(
        () => ({ settings, update, increaseFont, decreaseFont, reset }),
        [settings, update, increaseFont, decreaseFont, reset]
    );

    return (
        <ReaderSettingsContext.Provider value={value}>
            <ReaderSettingsStyle settings={settings} />
            {children}
        </ReaderSettingsContext.Provider>
    );
}

export function useReadingSettings(): ReaderSettingsContextValue {
    const context = useContext(ReaderSettingsContext);

    if (!context) {
        throw new Error('useReadingSettings 必须在 ReaderSettingsProvider 内使用');
    }

    return context;
}

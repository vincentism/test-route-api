export type ReaderTheme = 'light' | 'green' | 'brown' | 'dark';
export type LineHeightValue = 1.5 | 1.7 | 2.0;

export interface ReaderSettings {
    fontSizePx: number;
    lineHeight: LineHeightValue;
    theme: ReaderTheme;
    fontWeight: 'normal' | 'medium' | 'semibold';
}

export const DEFAULT_SETTINGS: ReaderSettings = {
    fontSizePx: 16,
    lineHeight: 1.7,
    theme: 'light',
    fontWeight: 'normal',
};

export const READER_SETTINGS_COOKIE = 'readingSettings';

const MIN_FONT_SIZE = 12;
const MAX_FONT_SIZE = 28;

const lineHeightOptions: LineHeightValue[] = [1.5, 1.7, 2.0];
const themeOptions: ReaderTheme[] = ['light', 'green', 'brown', 'dark'];
const fontWeightOptions: Array<ReaderSettings['fontWeight']> = ['normal', 'medium', 'semibold'];

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function normalizeReaderSettings(partial?: Partial<ReaderSettings> | null): ReaderSettings {
    const fontSizePx = clamp(
        typeof partial?.fontSizePx === 'number' ? Math.round(partial.fontSizePx) : DEFAULT_SETTINGS.fontSizePx,
        MIN_FONT_SIZE,
        MAX_FONT_SIZE
    );

    const lineHeight = lineHeightOptions.includes(partial?.lineHeight as LineHeightValue)
        ? (partial?.lineHeight as LineHeightValue)
        : DEFAULT_SETTINGS.lineHeight;

    const theme = themeOptions.includes(partial?.theme as ReaderTheme)
        ? (partial?.theme as ReaderTheme)
        : DEFAULT_SETTINGS.theme;

    const fontWeight = fontWeightOptions.includes(partial?.fontWeight as ReaderSettings['fontWeight'])
        ? (partial?.fontWeight as ReaderSettings['fontWeight'])
        : DEFAULT_SETTINGS.fontWeight;

    return {
        fontSizePx,
        lineHeight,
        theme,
        fontWeight,
    };
}

export function parseReaderSettingsCookie(raw?: string | null): ReaderSettings {
    if (!raw) {
        return DEFAULT_SETTINGS;
    }

    try {
        const decoded = decodeURIComponent(raw);
        const parsed = JSON.parse(decoded) as Partial<ReaderSettings>;
        return normalizeReaderSettings(parsed);
    } catch {
        return DEFAULT_SETTINGS;
    }
}

export function serializeReaderSettings(settings: ReaderSettings): string {
    return encodeURIComponent(JSON.stringify(normalizeReaderSettings(settings)));
}

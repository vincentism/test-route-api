/**
 * 全局颜色配置
 * 统一管理应用的主题颜色，便于全局维护和修改
 */

/**
 * 品牌主色调
 */
export const colors = {
  // 主色调 - 用于按钮、链接、强调等主要交互元素
  primary: '#C74AFC',
  
  // 渐变浅的主色调 - 用于渐变背景、悬停效果等
  primaryLight: '#8454FD',
  
  // 主色调的变体（用于不同状态）
  primaryDark: '#A637D9', // 悬停/按下状态
  primaryHover: '#B541E6', // 悬停状态（可选的中间色）
  
  // 其他常用颜色
  white: '#FFFFFF',
  black: '#1A1A1A',
  
  // 灰色系
  gray: {
    50: '#F8F9F9',
    100: '#F4F5F6',
    200: '#F5F7FA',
    300: '#FAFBFC',
    400: '#E5E5E5',
    500: '#999999',
    600: '#666666',
    700: '#333333',
    800: '#1A1A1A',
    900: '#171717',
  },
  
  // 边框颜色
  border: '#EEEEEE',
  borderLight: '#E5E5E5',
  
  // 背景颜色
  background: '#FFFFFF',
  backgroundLight: '#F8F9F9',
  backgroundGray: '#F4F5F6',
  
  // 文本颜色
  text: '#1A1A1A',
  textSecondary: '#666666',
  textTertiary: '#999999',
  
  // 阅读器主题颜色（保持不变，因为是阅读功能的专用主题）
  reader: {
    light: {
      bg: '#FFFFFF',
      fg: '#1a1a1a',
      cardBg: '#f8f8f8',
      border: '#e5e5e5',
    },
    green: {
      bg: '#DEEDD6',
      fg: '#1a3a1a',
      cardBg: '#d0e0c8',
      border: '#c0d5b8',
    },
    brown: {
      bg: '#D9B887',
      fg: '#2b1f15',
      cardBg: '#d0ab75',
      border: '#c69d65',
    },
    dark: {
      bg: '#000000',
      fg: '#e5e5e5',
      cardBg: '#1a1a1a',
      border: '#333333',
    },
  },
} as const;

/**
 * CSS 变量名称映射
 */
export const cssVarNames = {
  primary: '--color-primary',
  primaryLight: '--color-primary-light',
  primaryDark: '--color-primary-dark',
  primaryHover: '--color-primary-hover',
} as const;

/**
 * Tailwind 类名映射（用于在组件中使用）
 */
export const tailwindColors = {
  primary: 'text-primary',
  primaryLight: 'text-primary-light',
  primaryBg: 'bg-primary',
  primaryLightBg: 'bg-primary-light',
  primaryBorder: 'border-primary',
  primaryGradient: 'from-primary to-primary-light',
} as const;


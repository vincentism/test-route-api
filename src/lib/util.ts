// 仅导出客户端可用的工具函数
// 注意：不再导出SEO函数，因为SEO相关函数需要服务端依赖（next/headers）
// 如果需要在服务端组件中使用SEO函数，请直接从 ./seo 导入

import { NovelChapterListItem } from '@/types/api';
import { SeoPageType } from './app-config';
import { enDataMap } from './en-data-loader';

export function getBtoaUrl({
    scheme,
    sourceCode,
    lang,
    appId,
}: {
    scheme: string;
    sourceCode: string;
    lang: string;
    appId: string;
}){
    return `${scheme}:readonline(sourceCode=${sourceCode || ""}&lang=${lang || ""}&appId=${appId || ""}&source=1)`
}

/**
 * 判断当前是否为桌面设备
 * 使用更准确的判断标准：
 * 1. 屏幕宽度 >= 1024px（更符合现代桌面设备标准）
 * 2. 排除平板设备（通过用户代理字符串检测）
 * 3. 使用 matchMedia API 进行更准确的媒体查询
 * 
 * @returns 是否是桌面设备
 */
export function isDesktop(): boolean {
    // 服务端渲染时，默认返回 false（由服务端设备检测决定）
    if (typeof window === 'undefined') {
        return false;
    }

    // 检测平板设备（即使是宽屏也应该被视为移动设备）
    const ua = window.navigator.userAgent.toLowerCase();
    const isTablet = /ipad|android(?!.*mobile)|tablet/i.test(ua);
    if (isTablet) {
        return false;
    }

    // 使用 matchMedia API 进行更准确的断点检测
    // 使用 1024px 作为断点（Tailwind 的 lg 断点）
    // 如果浏览器不支持 matchMedia，回退到 innerWidth 检测
    if (window.matchMedia) {
        // 检查是否匹配桌面断点（>= 1024px）
        return window.matchMedia('(min-width: 1024px)').matches;
    }

    // 回退方案：使用 innerWidth 检测（>= 1024px）
    return window.innerWidth >= 1024;
}

export function triggerAppDownloadExpand() {
    // 触发自定义事件来展开 AppDownloadFloating 组件
    const event = new CustomEvent('triggerAppDownloadExpand');
    window.dispatchEvent(event);
};

export const debugLog = (args: any[]) => {
    if (process.env.NODE_ENV === 'development') {
        console.log(...args);
    }
};

/**
 * 格式化路由路径，将标题转换为 URL 友好的格式并拼接 ID
 * 规则：
 * - 空格替换为 '-'
 * - 移除 '?', '&', '\' 等特殊字符
 * - 格式：{formattedTitle}_{id}
 * - 自动识别阿拉伯语和希伯来语的小说，使用英文标题（从 enDataMap 查找）
 * 
 * 注意：客户端和服务端通用版本
 * 
 * @param title - 标题文本
 * @param id - ID（可以是字符串或数字）
 * @param type - 页面类型（可选）
 * @returns 格式化后的路径片段
 * 
 * @example
 * formatRoutePath('My Novel Title?', '123') // 'my-novel-title_123'
 * formatRoutePath('أنا اللونا', '1910606326100258818') // 'i-am-the-luna_1910606326100258818'
 */
export function formatRoutePath(
    title: string | undefined | null, 
    id: string | number | undefined | null,
    type?: SeoPageType
): string {
    if (!title || id === undefined || id === null) {
        return String(id || '');
    }
    
    // 尝试使用英文标题（如果是阿拉伯语/希伯来语小说）
    let finalTitle = title;
    if(type === SeoPageType.NOVEL_DETAIL){
        const englishTitle = enDataMap[String(id)];
        if (englishTitle) {
            finalTitle = englishTitle;
        }
    }

    // 统一处理为更 SEO 友好的 slug：
    // - 全部转为小写
    // - 针对特定语言做专门的字符转换（土耳其语、匈牙利语、罗马尼亚语、保加利亚语）
    // - 使用 Unicode 规范化去除拉丁字符重音/变音（ó → o, ł → l 等）
    // - 先删除 URL 不合规的危险字符（? & # / \ " ' < > 等）
    // - 再将其他非 a-z0-9 字符（空格、逗号、句号、冒号等）统一替换为 '-'
    // - 合并连续连字符并去除首尾连字符
    const idStr = String(id);
    const slug = finalTitle
        .toLowerCase()
        // 土耳其语特殊处理：İ/ı 需要特殊转换
        .replace(/ı/g, 'i')  // 土耳其语小写无点 i
        .replace(/ğ/g, 'g')  // 土耳其语软 g
        .replace(/ş/g, 's')  // 土耳其语 ş
        .replace(/ç/g, 'c')  // 土耳其语 ç
        // 匈牙利语特殊处理：双重音符字母
        .replace(/ő/g, 'o')  // 匈牙利语长 o
        .replace(/ű/g, 'u')  // 匈牙利语长 u
        // 罗马尼亚语特殊处理：带逗号下标的字母
        .replace(/ș/g, 's')  // 罗马尼亚语 ș
        .replace(/ț/g, 't')  // 罗马尼亚语 ț
        // 保加利亚语（西里尔字母）转拉丁字母
        .replace(/а/g, 'a').replace(/б/g, 'b').replace(/в/g, 'v').replace(/г/g, 'g')
        .replace(/д/g, 'd').replace(/е/g, 'e').replace(/ж/g, 'zh').replace(/з/g, 'z')
        .replace(/и/g, 'i').replace(/й/g, 'y').replace(/к/g, 'k').replace(/л/g, 'l')
        .replace(/м/g, 'm').replace(/н/g, 'n').replace(/о/g, 'o').replace(/п/g, 'p')
        .replace(/р/g, 'r').replace(/с/g, 's').replace(/т/g, 't').replace(/у/g, 'u')
        .replace(/ф/g, 'f').replace(/х/g, 'h').replace(/ц/g, 'ts').replace(/ч/g, 'ch')
        .replace(/ш/g, 'sh').replace(/щ/g, 'sht').replace(/ъ/g, 'a').replace(/ь/g, 'y')
        .replace(/ю/g, 'yu').replace(/я/g, 'ya')
        .normalize('NFKD')
        // 去除组合音标（主要影响拉丁语系重音/变音字符）
        .replace(/[\u0300-\u036f]/g, '')
        // 先删除 URL 不合规的危险字符：? & # / \ " ' < > | { } [ ] ^ ` % + = 等
        .replace(/[?&#\/\\"'<>|{}\[\]^`%+=]/g, '')
        // 再将剩余的非 a-z0-9 字符（空格、逗号、句号、冒号等）统一替换为 '-'
        .replace(/[^a-z0-9]+/g, '-')
        // 去除首尾的 '-'
        .replace(/^-+|-+$/g, '');

    // 如果 slug 为空（例如标题全是表情或非拉丁字符），则仅返回 id，避免生成无意义的连字符
    if (!slug) {
        return idStr;
    }


    return `${slug}_${idStr}`;
}

/**
 * 安全解码路由参数
 * - 避免重复解码抛错
 * - 兼容部分浏览器或外链对参数的编码差异（如包含 ':'、'%' 等）
 */
export function safeDecodeURIComponent(value: string | undefined | null): string {
    if (!value) return '';
    try {
        return decodeURIComponent(value);
    } catch {
        // 如果已被解码或包含异常的 % 序列，直接返回原值
        return value;
    }
}

/**
 * 从形如 `{title}_{id}` 的路由参数中提取 id
 * - 先进行安全解码
 * - 以最后一个下划线为界，取最后一段
 * - 不对 id 进行字符过滤，保持与后端校验一致
 */
export function extractIdFromCompositeParam(param: string | undefined | null): string {
    const decoded = safeDecodeURIComponent(param || '');
    if (!decoded) return '';
    const lastUnderscoreIndex = decoded.lastIndexOf('_');
    if (lastUnderscoreIndex === -1) {
        return decoded;
    }
    return decoded.slice(lastUnderscoreIndex + 1);
}

export function replaceChapterTitle (chapterItem: NovelChapterListItem, locale: string) {
    if(locale=="ar" || locale=="he") {
        return `chapter_${chapterItem.chapterNum}`;
    }
    return chapterItem.title;
}

export function isRTL(locale: string): boolean {
    return ['ar', 'he'].includes(locale);
}
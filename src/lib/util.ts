// 仅导出客户端可用的工具函数
// 注意：不再导出SEO函数，因为SEO相关函数需要服务端依赖（next/headers）
// 如果需要在服务端组件中使用SEO函数，请直接从 ./seo 导入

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
 * 
 * @param title - 标题文本
 * @param id - ID（可以是字符串或数字）
 * @returns 格式化后的路径片段
 * 
 * @example
 * formatRoutePath('My Novel Title?', '123') // 'My-Novel-Title_123'
 * formatRoutePath('Chapter & Section', 456) // 'Chapter--Section_456'
 */
export function formatRoutePath(title: string | undefined | null, id: string | number | undefined | null): string {
    if (!title || id === undefined || id === null) {
        return String(id || '');
    }
    
    const formattedTitle = title
        .replaceAll(' ', '-')
        .replaceAll('?', '')
        .replaceAll('&', '')
        .replaceAll('\\', '')
        .replaceAll('\/', '')
        .replaceAll('"', '')
        .replaceAll("'", '')
        .replaceAll('<', '')
        .replaceAll('>', '');
    
    return `${formattedTitle}_${id}`;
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
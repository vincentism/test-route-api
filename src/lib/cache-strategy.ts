/**
 * CDN 缓存策略管理
 * 根据用户类型和场景动态设置缓存策略
 */

export type UserType = 'bot' | 'normal' | 'authenticated' | 'preview';

export interface CacheStrategy {
    userType: UserType;
    cacheControl: string;
    cdnCache: boolean;
    ttl: number; // 缓存时间（秒）
    description: string;
}

/**
 * 检测是否为搜索引擎爬虫
 */
export function isCrawlerBot(userAgent: string): boolean {
    const botPatterns = [
        'googlebot',
        'bingbot',
        'slurp', // Yahoo
        'duckduckbot',
        'baiduspider',
        'yandexbot',
        'sogou',
        'exabot',
        'facebot', // Facebook
        'ia_archiver', // Alexa
        'twitterbot',
    ];

    const ua = userAgent.toLowerCase();
    return botPatterns.some(pattern => ua.includes(pattern));
}

/**
 * 获取用户类型
 */
export function getUserType(headers: Headers): UserType {
    const userAgent = headers.get('user-agent') || '';

    // 检查预览模式（可以通过查询参数或特殊header）
    const isPreview = headers.get('x-preview-mode') === 'true';
    if (isPreview) {
        return 'preview';0
    }

    // 检查认证状态（如果有登录系统）
    const authToken = headers.get('authorization') || headers.get('cookie')?.includes('auth-token');
    if (authToken) {
        return 'authenticated';
    }

    // 检查是否为爬虫
    if (isCrawlerBot(userAgent)) {
        return 'bot';
    }

    return 'normal';
}

/**
 * 获取缓存策略配置
 */
export function getCacheStrategy(userType: UserType): CacheStrategy {
    const strategies: Record<UserType, CacheStrategy> = {
        // 搜索引擎爬虫 - 最激进的缓存
        bot: {
            userType: 'bot',
            cacheControl: 'public, s-maxage=3600, stale-while-revalidate=7200',
            cdnCache: true,
            ttl: 3600, // 1小时
            description: 'SEO优化：长时间CDN缓存',
        },

        // 普通用户 - 中等缓存
        normal: {
            userType: 'normal',
            cacheControl: 'public, s-maxage=300, stale-while-revalidate=600',
            cdnCache: true,
            ttl: 300, // 5分钟
            description: '普通用户：中等CDN缓存',
        },

        // 登录用户 - 短缓存或个性化内容
        authenticated: {
            userType: 'authenticated',
            cacheControl: 'private, max-age=60',
            cdnCache: false,
            ttl: 60, // 1分钟
            description: '登录用户：个性化内容，短缓存',
        },

        // 预览模式 - 不缓存
        preview: {
            userType: 'preview',
            cacheControl: 'no-cache, no-store, must-revalidate',
            cdnCache: false,
            ttl: 0,
            description: '预览模式：实时渲染，不缓存',
        },
    };

    return strategies[userType];
}

/**
 * 应用缓存策略到响应头
 * 注意：Next.js App Router 中需要在路由处理器或中间件中使用
 */
export function applyCacheHeaders(headers: Headers): Headers {
    const userType = getUserType(headers);
    const strategy = getCacheStrategy(userType);

    const responseHeaders = new Headers();
    responseHeaders.set('Cache-Control', strategy.cacheControl);
    responseHeaders.set('X-Cache-Strategy', strategy.userType);
    responseHeaders.set('X-Cache-TTL', strategy.ttl.toString());

    // CDN特定的头（根据你使用的CDN调整）
    if (strategy.cdnCache) {
        // Vercel
        responseHeaders.set('X-Vercel-Cache', 'HIT');
        // Cloudflare
        responseHeaders.set('CF-Cache-Status', 'HIT');
        // 通用CDN缓存键（基于User-Agent的mobile/desktop）
        const userAgent = headers.get('user-agent') || '';
        const deviceType = /mobile|android|iphone/i.test(userAgent) ? 'mobile' : 'desktop';
        responseHeaders.set('Vary', 'User-Agent');
        responseHeaders.set('X-Device-Type', deviceType);
    }

    return responseHeaders;
}

/**
 * 在页面组件中使用的辅助函数
 */
export async function getCacheStrategyForRequest(
    requestHeaders: Headers,
    searchParams?: URLSearchParams
): Promise<CacheStrategy> {
    // 检查URL查询参数中的预览模式
    const isPreviewParam = searchParams?.get('preview') === 'true';

    if (isPreviewParam) {
        return getCacheStrategy('preview');
    }

    const userType = getUserType(requestHeaders);
    return getCacheStrategy(userType);
}

/**
 * 日志记录辅助函数（可选）
 */
export function logCacheStrategy(strategy: CacheStrategy, path: string) {
    if (process.env.NODE_ENV === 'development') {
        console.log(`[Cache Strategy] ${path}`, {
            userType: strategy.userType,
            cdnCache: strategy.cdnCache,
            ttl: `${strategy.ttl}s`,
            description: strategy.description,
        });
    }
}


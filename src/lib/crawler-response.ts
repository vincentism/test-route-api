import { NextRequest, NextResponse } from 'next/server';
import { generateMetadata } from './seo';
import { SeoPageType } from './app-config';

/**
 * 检测是否为社交分享爬虫
 * 仅返回轻量级HTML给社交分享爬虫
 * 
 * 搜索引擎爬虫（Googlebot、Bingbot等）必须返回完整网页
 * Meta-ExternalAgent爬虫也必须返回完整网页（用于AI训练和产品改进）
 * 
 * 参考：
 * - https://developers.facebook.com/docs/sharing/webmasters/web-crawlers
 * - Meta-ExternalAgent用于训练AI模型和改进产品，不仅仅是分享预览
 */
export function isMetaCrawler(userAgent: string): boolean {
    if (!userAgent) return false;

    // 仅社交分享爬虫 - 只需要Meta标签用于分享预览
    // 这些爬虫不用于搜索排名或AI训练，返回轻量级HTML是安全的
    // 注意：meta-externalagent 被排除，因为它需要完整网页内容
    const socialOnlyCrawlers = /facebookexternalhit|facebookcatalog/i;

    return socialOnlyCrawlers.test(userAgent);
}

/**
 * 从URL路径提取参数
 * 复用 inferUrlMetadata() 推断页面类型
 */
function extractParamsFromPath(pathname: string): {
    locale: string;
    pageType: SeoPageType;
    novelId?: string;
    chapterId?: string;
} {
    const segments = pathname.split('/').filter(Boolean);
    const locale = segments[0] || 'en';


    // 章节页面：/novel/xxx/yyy
    if (pathname.match(/\/novel\/[^/]+\/[^/]+$/)) {
        const novelId = segments[2];
        const chapterId = segments[4];
        return { locale, novelId, chapterId, pageType: SeoPageType.CHAPTER_DETAIL };
    }

    // 小说详情页：/novel/xxx
    if (pathname.includes('/novel/') && !pathname.match(/\/novel\/[^/]+\/[^/]+$/)) {
        const novelId = segments[2];
        return { locale, novelId, pageType: SeoPageType.NOVEL_DETAIL };
    }

    // 首页及其他页面
    return { locale, pageType: SeoPageType.HOME };
}

/**
 * 为爬虫生成轻量级HTML响应
 * 复用 generateMetadata() 的逻辑
 */
export async function generateCrawlerResponse(request: NextRequest): Promise<NextResponse | null> {
    const userAgent = request.headers.get('user-agent') || '';

    // 只处理Meta爬虫
    if (!isMetaCrawler(userAgent)) {
        return null;
    }

    console.log('isMetaCrawler')

    const pathname = request.nextUrl.pathname;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

    try {
        const { locale, pageType, novelId, chapterId } = extractParamsFromPath(pathname);

        // 复用 generateMetadata 获取SEO数据
        const metadata = await generateMetadata({
            params: { locale, novelId, chapterId },
            pageType,
        });

        const title = (metadata.title || '') as string;
        const description = metadata.description || '';

        let ogImage = `${baseUrl}/logo.webp`;
        if (metadata.openGraph?.images) {
            const images = Array.isArray(metadata.openGraph.images)
                ? metadata.openGraph.images
                : [metadata.openGraph.images];
            if (images.length > 0) {
                const img = images[0] as any;
                ogImage = img?.url || ogImage;
            }
        }

        let ogUrl = `${baseUrl}${pathname}`;
        if (metadata.openGraph?.url) {
            ogUrl = typeof metadata.openGraph.url === 'string'
                ? metadata.openGraph.url
                : metadata.openGraph.url.toString();
        }

        // 生成轻量级HTML
        const html = generateMinimalHTML({
            title,
            description,
            image: ogImage,
            url: ogUrl,
            locale,
        });

        return new NextResponse(html, {
            status: 200,
            headers: {
                'Content-Type': 'text/html; charset=utf-8',
                'Cache-Control': 'public, max-age=3600',
                'Content-Language': locale,
            },
        });
    } catch (error) {
        console.error('[Crawler] Error generating response:', error);
        return null;
    }
}

/**
 * 生成最小化的HTML，仅包含Meta标签
 */
function generateMinimalHTML(data: {
    title: string;
    description: string;
    image: string;
    url: string;
    locale: string;
}): string {
    const { title, description, image, url, locale } = data;

    // 转义HTML特殊字符
    const escape = (str: string) =>
        str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

    const escapedTitle = escape(title);
    const escapedDesc = escape(description);

    return `<!DOCTYPE html>
<html lang="${escape(locale)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapedTitle}</title>
  <meta name="description" content="${escapedDesc}">
  <link rel="canonical" href="${escape(url)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapedTitle}">
  <meta property="og:description" content="${escapedDesc}">
  <meta property="og:url" content="${escape(url)}">
  <meta property="og:image" content="${escape(image)}">
  <meta property="og:image:width" content="800">
  <meta property="og:image:height" content="600">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapedTitle}">
  <meta name="twitter:description" content="${escapedDesc}">
  <meta name="twitter:image" content="${escape(image)}">
</head>
<body>
  <p>${escapedTitle}</p>
  <p>${escapedDesc}</p>
</body>
</html>`;
}

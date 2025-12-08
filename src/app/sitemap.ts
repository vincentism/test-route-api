import { MetadataRoute } from 'next';
import { getSupportedLocales, getDefaultLocale } from '@/lib/i18n';
import { configService } from '@/lib/config-service';
import { getTodayDate } from '@/lib/sitemap-store';

const domain = process.env.NEXT_PUBLIC_BASE_URL;

// 标记为动态路由，避免在构建时进行静态预渲染导致调用 headers 等动态 API 报错
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * 生成站点地图索引
 * Next.js 会自动处理这个文件，生成 /sitemap.xml
 * 
 * 返回 sitemap index，包含所有语言的 sitemap 链接
 * lastModified 每天都会更新为今天的日期
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = [];
  
  try {
    await configService.getConfig();
    const supportedLocales = getSupportedLocales();
    
    // 获取今天的日期（用于 lastModified，每天都是新的时间）
    const today = getTodayDate();
    
    // 添加 home sitemap
    urls.push({
      url: `${domain}/sitemap-home.xml`,
      lastModified: today,
      changeFrequency: 'daily',
      priority: 1.0,
    });
    
    // 添加各语言的 sitemap
    for (const locale of supportedLocales) {
      urls.push({
        url: `${domain}/sitemap-${locale}.xml`,
        lastModified: today,
        changeFrequency: 'daily',
        priority: 1.0,
      });
    }
  } catch (error) {
    // 如果配置加载失败，至少返回默认语言的 sitemap
    const defaultLocale = getDefaultLocale();
    const today = getTodayDate();
    urls.push({
      url: `${domain}/sitemap-${defaultLocale}.xml`,
      lastModified: today,
      changeFrequency: 'daily',
      priority: 1.0,
    });
  }

  return urls;
}


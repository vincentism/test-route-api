import { MetadataRoute } from 'next';
import { apiClient } from '@/lib/api-client';
import { getSupportedLocales, getDefaultLocale } from '@/lib/i18n';
import { configService } from '@/lib/config-service';
import { formatRoutePath } from '@/lib/util';
import { NovelItem } from '@/types/api';
import { generateAllSitemaps } from '@/lib/sitemap-generator';

const domain = process.env.NEXT_PUBLIC_BASE_URL;
const MAX_NOVELS_PER_LOCALE = 1000; // 限制每个语言的小说数量，避免 sitemap 过大
const MAX_CHAPTERS_PER_NOVEL = 20; // 限制每个小说的章节数量
const NOVEL_CHAPTER_CONCURRENCY = 10; // 控制章节请求的并发数
const CHAPTER_PAGE_SIZE = 20; // 每个小说请求的章节数量上限

// 设置缓存时间：1小时（3600秒）
// 这意味着第一次访问时会生成 sitemap，之后1小时内会使用缓存
// 1小时后再次访问时会重新生成
export const revalidate = 172800; // 单位：秒
// 标记为动态路由，避免在构建时进行静态预渲染导致调用 headers 等动态 API 报错
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * 检查章节是否解锁
 * unlockStatus: 0未解锁 1已解锁
 * subUnlockStatus: 0未解锁 1已解锁 2vip解锁
 */
function isChapterUnlocked(chapter: { unlockStatus?: number; subUnlockStatus?: number }): boolean {
  return (chapter.unlockStatus === 1) || (chapter.subUnlockStatus !== undefined && chapter.subUnlockStatus > 0);
}

async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  iterator: (item: T) => Promise<void>
): Promise<void> {
  if (limit <= 1) {
    for (const item of items) {
      await iterator(item);
    }
    return;
  }

  const executing: Promise<void>[] = [];

  for (const item of items) {
    while (executing.length >= limit) {
      await Promise.race(executing);
    }

    const task = (async () => {
      await iterator(item);
    })();

    const monitor = task.catch(error => {
      console.error('Error in concurrent task:', error);
    });

    executing.push(monitor);

    monitor.finally(() => {
      const index = executing.indexOf(monitor);
      if (index >= 0) {
        executing.splice(index, 1);
      }
    });
  }

  await Promise.all(executing);
}

/**
 * 生成站点地图
 * Next.js 会自动处理这个文件，生成 /sitemap.xml
 * 
 * 资源路径层级：
 * getHomeList -> getHomeDetail -> getNovelChapterList -> getNovelChapterDetail (只取解锁的)
 * 
 * 缓存机制：
 * - 第一次访问 /sitemap.xml 时会执行此函数生成 sitemap
 * - 之后在 revalidate 时间内（1小时）会直接返回缓存的结果
 * - 1小时后再次访问时会重新生成
 */
function getValidDate(value?: string | number | Date, fallbackDate?: Date): Date {
  if (!value) {
    return fallbackDate ? new Date(fallbackDate) : new Date();
  }

  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return fallbackDate ? new Date(fallbackDate) : new Date();
  }

  return date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 访问 /sitemap.xml 时，优先生成 public 下的 XML 文件（索引 + 分语言）
  try {
    await generateAllSitemaps();
  } catch (e) {
    console.warn('generateAllSitemaps failed:', e);
  }

  // 为避免重复消耗外部接口，这里仅返回各语言首页，完整 URL 请以 public/sitemap.xml 为准。
  const urls: MetadataRoute.Sitemap = [];
  try {
    await configService.getConfig();
    const supportedLocales = getSupportedLocales();
    for (const locale of supportedLocales) {
      const now = new Date();
      urls.push({
        url: `${domain}/${locale}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 1.0,
        alternates: {
          languages: Object.fromEntries(
            supportedLocales.map(loc => [loc, `${domain}/${loc}`])
          ),
        },
      });
    }
  } catch (error) {
    const defaultLocale = getDefaultLocale();
    const now = new Date();
    urls.push({
      url: `${domain}/${defaultLocale}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    });
  }

  return urls;
}


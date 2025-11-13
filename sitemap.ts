import { MetadataRoute } from 'next';
import { apiClient } from '@/lib/api-client';
import { getSupportedLocales, getDefaultLocale } from '@/lib/i18n';
import { configService } from '@/lib/config-service';
import { formatRoutePath } from '@/lib/util';
import { NovelItem } from '@/types/api';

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
  const urls: MetadataRoute.Sitemap = [];
  const novelIdSet = new Set<string>(); // 用于去重，避免重复添加同一小说

  try {
    // 获取配置以更新支持的语言列表
    await configService.getConfig();
    const supportedLocales = getSupportedLocales();

    // 1. 添加所有语言版本的首页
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

    // 3. 按照层级关系获取资源：getHomeList -> getHomeDetail -> getNovelChapterList
    for (const locale of supportedLocales) {
      try {
        // 3.1 获取 Home List
        const homeListResponse = await apiClient.getHomeList(locale);
        const homeList = homeListResponse?.data || [];

        for (const home of homeList) {
          if (!home?.id) continue;

          const homeId = home.id;
          const homePath = formatRoutePath(home.title, home.id);
          
          // 添加 Home Detail 页面
          urls.push({
            url: `${domain}/${locale}/stories/${homePath}`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.8,
          });

          try {
            // 3.2 获取 Home Detail，从中获取 novelList
            const homeDetailResponse = await apiClient.getHomeDetail(homeId, locale);
            const homeData = homeDetailResponse?.data;
            const columnList = homeData?.columnList || [];

            // 从所有 column 中收集 novel
            const novels: NovelItem[] = [];
            for (const column of columnList) {
              const columnNovels = column?.novelList || [];
              for (const novel of columnNovels) {
                if (novel?.id && !novelIdSet.has(`${locale}-${novel.id}`)) {
                  novels.push(novel);
                  novelIdSet.add(`${locale}-${novel.id}`);
                }
              }
            }

            // 限制小说数量，避免 sitemap 过大
            const limitedNovels = novels.slice(0, MAX_NOVELS_PER_LOCALE);

            // 3.3 对每个 novel，获取章节列表
            const novelEntries = limitedNovels
              .map(novel => {
                if (!novel?.id) return null;

                const novelId = novel.id;
                const novelTitle = novel.title || (novel as { name?: string }).name || '';
                const novelPath = formatRoutePath(novelTitle, novelId);
                const novelUrl = `${domain}/${locale}/novel/${novelPath}`;
                const novelLastModified = getValidDate(novel.lastChapterUpdateTime);

                urls.push({
                  url: novelUrl,
                  lastModified: novelLastModified,
                  changeFrequency: 'daily',
                  priority: 0.9,
                });

                return {
                  novelId,
                  novelPath,
                  novelLastModified,
                };
              })
              .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

            await runWithConcurrency(novelEntries, NOVEL_CHAPTER_CONCURRENCY, async ({ novelId, novelPath, novelLastModified }) => {
              try {
                const chapterListResponse = await apiClient.getNovelChapterList(novelId, locale, CHAPTER_PAGE_SIZE);
                const chapters = chapterListResponse?.data?.list || [];

                // 只添加解锁的章节，并限制数量
                const unlockedChapters = chapters
                  .filter(chapter => chapter?.id && isChapterUnlocked(chapter))
                  .slice(0, MAX_CHAPTERS_PER_NOVEL);

                for (const chapter of unlockedChapters) {
                  if (!chapter?.id) continue;

                  const chapterPath = formatRoutePath(chapter.title, chapter.id);
                  const chapterLastModified = getValidDate(chapter?.updateTime, novelLastModified);
                  urls.push({
                    url: `${domain}/${locale}/novel/${novelPath}/${chapterPath}`,
                    lastModified: chapterLastModified,
                    changeFrequency: 'weekly',
                    priority: 0.85,
                  });
                }
              } catch (error) {
                // 如果获取章节列表失败，跳过该小说的章节
                console.warn(`Failed to get chapters for novel ${novelId}:`, error);
              }
            });
          } catch (error) {
            // 如果获取 Home Detail 失败，跳过该 home
            console.warn(`Failed to get home detail for ${homeId}:`, error);
          }
        }
      } catch (error) {
        // 如果某个语言的 Home List 获取失败，继续处理下一个语言
        console.warn(`Failed to get home list for locale ${locale}:`, error);
      }
    }

  } catch (error) {
    console.error('Error generating sitemap:', error);
    // 即使出错，也至少返回首页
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


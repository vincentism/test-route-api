import fs from 'node:fs/promises';
import path from 'node:path';
import { apiClient } from '@/lib/api-client';
import { getSupportedLocales } from '@/lib/i18n';
import { configService } from '@/lib/config-service';
import { formatRoutePath, replaceChapterTitle } from '@/lib/util';
import type { NovelItem } from '@/types/api';
import { readMetadata, writeMetadata, getOrCreateTimestamp, setLastFullGeneration, generateUrlKey, shouldUpdateToday } from '@/lib/sitemap-store';
import { SeoPageType } from './app-config';

const domain = process.env.NEXT_PUBLIC_BASE_URL;

const MAX_NOVELS_PER_LOCALE = 1000;
const MAX_CHAPTERS_PER_NOVEL = 20;
const NOVEL_CHAPTER_CONCURRENCY = 10;
const CHAPTER_PAGE_SIZE = 20;

function getValidDate(value?: string | number | Date, fallbackDate?: Date): Date {
  if (!value) return fallbackDate ? new Date(fallbackDate) : new Date();
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) return fallbackDate ? new Date(fallbackDate) : new Date();
  return date;
}

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\'/g, '&apos;');
}

async function ensurePublicDir() {
  const dir = path.join(process.cwd(), 'public');
  await fs.mkdir(dir, { recursive: true });
}

async function writeFilePublic(relPath: string, content: string) {
  await ensurePublicDir();
  const full = path.join(process.cwd(), 'public', relPath);
  await fs.writeFile(full, content, 'utf-8');
}

async function runWithConcurrency<T>(items: T[], limit: number, iterator: (item: T) => Promise<void>): Promise<void> {
  if (limit <= 1) {
    for (const item of items) await iterator(item);
    return;
  }
  const executing: Promise<void>[] = [];
  for (const item of items) {
    while (executing.length >= limit) await Promise.race(executing);
    let monitored: Promise<void> | any = null;
    const task = iterator(item).catch(() => {});
    monitored = task.finally(() => {
      const i = executing.indexOf(monitored);
      if (i >= 0) executing.splice(i, 1);
    });
    executing.push(monitored);
  }
  await Promise.all(executing);
}

function buildUrlSetXml(urls: { loc: string; lastmod: string; changefreq?: string; priority?: string }[]): string {
  const items = urls
    .map(u => `  <url>\n    <loc>${xmlEscape(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>${u.changefreq ? `\n    <changefreq>${u.changefreq}</changefreq>` : ''}${u.priority ? `\n    <priority>${u.priority}</priority>` : ''}\n  </url>`) 
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

function buildUrlSetXmlWithAlternates(urls: { loc: string; lastmod: string; changefreq?: string; priority?: string; alternates?: { hreflang: string; href: string }[] }[]): string {
  const items = urls
    .map(u => {
      const alt = (u.alternates || [])
        .map(a => `    <xhtml:link rel="alternate" hreflang="${xmlEscape(a.hreflang)}" href="${xmlEscape(a.href)}" />`)
        .join('\n');
      return `  <url>\n    <loc>${xmlEscape(u.loc)}</loc>${alt ? `\n${alt}` : ''}\n    <lastmod>${u.lastmod}</lastmod>${u.changefreq ? `\n    <changefreq>${u.changefreq}</changefreq>` : ''}${u.priority ? `\n    <priority>${u.priority}</priority>` : ''}\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${items}\n</urlset>\n`;
}

function buildSitemapIndexXml(items: { loc: string; lastmod?: string }[]): string {
  const body = items
    .map(i => `  <sitemap>\n    <loc>${xmlEscape(i.loc)}</loc>${i.lastmod ? `\n    <lastmod>${i.lastmod}</lastmod>` : ''}\n  </sitemap>`) 
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

export type GeneratedSitemapSummary = {
  locales: string[];
  files: string[];
};

export async function generateAllSitemaps(): Promise<GeneratedSitemapSummary> {
  await configService.getConfig();
  const locales = getSupportedLocales();
  const meta = await readMetadata();

  const perLocaleFiles: string[] = [];

  for (const locale of locales) {
    const novelIdSet = new Set<string>();
    const urlSet = new Set<string>();
    const urlEntries: { loc: string; lastmod: string; changefreq?: string; priority?: string }[] = [];

    // homepage for locale
    const homeUrl = `${domain}/${locale}`;
    const homeKey = generateUrlKey(homeUrl);
    const homeLast = getOrCreateTimestamp(meta, homeKey, new Date());
    if (!urlSet.has(homeUrl)) {
      urlEntries.push({ loc: homeUrl, lastmod: homeLast.toISOString(), changefreq: 'daily', priority: '1.0' });
      urlSet.add(homeUrl);
    }

    try {
      const homeListResponse = await apiClient.getHomeList(locale);
      const homeList = homeListResponse?.data || [];

      for (const home of homeList) {
        if (!home?.id) continue;
        const homePath = formatRoutePath(home.title, home.id);
        const storyUrl = `${domain}/${locale}/stories/${homePath}`;
        const storyKey = generateUrlKey(storyUrl);
        const storyLast = getOrCreateTimestamp(meta, storyKey, new Date());
        if (!urlSet.has(storyUrl)) {
          urlEntries.push({ loc: storyUrl, lastmod: storyLast.toISOString(), changefreq: 'daily', priority: '0.8' });
          urlSet.add(storyUrl);
        }

        try {
          const homeDetailResponse = await apiClient.getHomeDetail(home.id, locale);
          const homeData = homeDetailResponse?.data;
          const columnList = homeData?.columnList || [];

          const novels: NovelItem[] = [];
          for (const column of columnList) {
            const list = column?.novelList || [];
            for (const n of list) if (n?.id && !novelIdSet.has(String(n.id))) {
              novels.push(n);
              novelIdSet.add(String(n.id));
            }
          }

          const limitedNovels = novels.slice(0, MAX_NOVELS_PER_LOCALE);

          const novelEntries = limitedNovels
            .map(novel => {
              if (!novel?.id) return null;
              const novelId = novel.id;
              const novelTitle = novel.title || (novel as { name?: string }).name || '';
              const novelPath = formatRoutePath(novelTitle, novelId, SeoPageType.NOVEL_DETAIL);
              const novelUrl = `${domain}/${locale}/novel/${novelPath}`;
              const novelKey = generateUrlKey(novelUrl);
              const novelInitial = getValidDate((novel as any).lastChapterUpdateTime);
              const novelLast = getOrCreateTimestamp(meta, novelKey, novelInitial);
              if (!urlSet.has(novelUrl)) {
                urlEntries.push({ loc: novelUrl, lastmod: novelLast.toISOString(), changefreq: 'weekly', priority: '0.9' });
                urlSet.add(novelUrl);
              }
              return { novelId, novelPath, novelLast };
            })
            .filter((x): x is { novelId: string; novelPath: string; novelLast: Date } => Boolean(x));

          await runWithConcurrency(novelEntries, NOVEL_CHAPTER_CONCURRENCY, async ({ novelId, novelPath, novelLast }) => {
            try {
              const chapterListResponse = await apiClient.getNovelChapterList(novelId, locale, CHAPTER_PAGE_SIZE);
              const chapters = chapterListResponse?.data?.list || [];
              const unlocked = chapters.filter((ch: any) => ch?.id && ((ch.unlockStatus === 1) || (ch.subUnlockStatus && ch.subUnlockStatus > 0))).slice(0, MAX_CHAPTERS_PER_NOVEL);
              for (const ch of unlocked) {
                const chPath = formatRoutePath(replaceChapterTitle(ch, locale), ch.id, SeoPageType.CHAPTER_DETAIL);
                const chUrl = `${domain}/${locale}/novel/${novelPath}/${chPath}`;
                const chKey = generateUrlKey(chUrl);
                const chInitial = getValidDate(ch?.updateTime, novelLast);
                const chLast = getOrCreateTimestamp(meta, chKey, chInitial);
                if (!urlSet.has(chUrl)) {
                  urlEntries.push({ loc: chUrl, lastmod: chLast.toISOString(), changefreq: 'monthly', priority: '0.8' });
                  urlSet.add(chUrl);
                }
              }
            } catch {}
          });
        } catch {}
      }
    } catch {}

    // write locale file
    const rel = `sitemap-${locale}.xml`;
    const xml = buildUrlSetXml(urlEntries);
    await writeFilePublic(rel, xml);
    perLocaleFiles.push(rel);
  }

  setLastFullGeneration(meta);
  await writeMetadata(meta);

  // write home sitemap (with alternates)
  const homeUrls = locales.map(l => {
    const loc = `${domain}/${l}`;
    const last = getOrCreateTimestamp(meta, generateUrlKey(loc), new Date()).toISOString();
    const alternates = locales.map(hrefLang => ({ hreflang: hrefLang, href: `${domain}/${hrefLang}` }));
    return { loc, lastmod: last, changefreq: 'daily', priority: '1.0', alternates };
  });
  const homeXml = buildUrlSetXmlWithAlternates(homeUrls);
  await writeFilePublic('sitemap-home.xml', homeXml);

  // write index
  const indexItems = [
    { loc: `${domain}/sitemap-home.xml` },
    ...locales.map(l => ({ loc: `${domain}/sitemap-${l}.xml` })),
  ];
  const indexXml = buildSitemapIndexXml(indexItems);
  await writeFilePublic('sitemap.xml', indexXml);

  return { locales, files: ['sitemap.xml', 'sitemap-home.xml', ...perLocaleFiles] };
}

/**
 * 根据 URL 推断 changefreq 和 priority
 */
function inferUrlMetadata(url: string): { changefreq: string; priority: string } {
  if (url.match(/\/novel\/[^/]+\/[^/]+$/)) {
    // 章节页面：/novel/xxx/yyy
    return { changefreq: 'monthly', priority: '0.8' };
  } else if (url.includes('/novel/')) {
    // 小说页面：/novel/xxx
    return { changefreq: 'weekly', priority: '0.9' };
  } else if (url.includes('/stories/')) {
    // 故事列表页面
    return { changefreq: 'daily', priority: '0.8' };
  } else {
    // 首页
    return { changefreq: 'daily', priority: '1.0' };
  }
}

/**
 * 获取或创建 URL 的时间戳（兼容完整 URL 和规范化 key）
 */
function getOrCreateUrlTimestamp(meta: any, fullUrl: string, proposed?: Date): Date {
  // 优先使用完整 URL 作为 key（兼容现有缓存）
  if (meta.urls[fullUrl]) {
    return new Date(meta.urls[fullUrl].lastModified);
  }
  
  // 如果完整 URL 不存在，尝试使用规范化 key
  const normalizedKey = generateUrlKey(fullUrl);
  if (meta.urls[normalizedKey]) {
    // 将规范化 key 的数据也复制到完整 URL（用于兼容）
    meta.urls[fullUrl] = { ...meta.urls[normalizedKey] };
    return new Date(meta.urls[normalizedKey].lastModified);
  }
  
  // 如果都不存在，创建新的
  const now = proposed instanceof Date && !Number.isNaN(proposed.getTime()) ? proposed : new Date();
  const iso = now.toISOString();
  meta.urls[fullUrl] = { firstGeneratedAt: iso, lastModified: iso };
  // 同时保存规范化 key（用于未来迁移）
  if (normalizedKey !== fullUrl) {
    meta.urls[normalizedKey] = { firstGeneratedAt: iso, lastModified: iso };
  }
  return new Date(iso);
}

/**
 * 生成单个语言的 sitemap XML（支持缓存和增量更新）
 * @param locale 语言代码
 * @returns sitemap XML 字符串
 */
export async function generateLocaleSitemap(locale: string): Promise<string> {
  const meta = await readMetadata();
  const shouldUpdate = shouldUpdateToday(meta);
  
  const novelIdSet = new Set<string>();
  const urlSet = new Set<string>();
  const urlEntries: { loc: string; lastmod: string; changefreq?: string; priority?: string }[] = [];

  // 先从缓存中读取属于当前 locale 的所有 URL
  const cachedUrls = new Set<string>();
  for (const [url, urlMeta] of Object.entries(meta.urls)) {
    // 检查 URL 是否属于当前 locale（完整 URL 或 key 格式）
    if (url.includes(`/${locale}/`) || url === `${domain}/${locale}` || url.endsWith(`/${locale}`)) {
      cachedUrls.add(url);
      const urlInfo = inferUrlMetadata(url);
      urlEntries.push({
        loc: url,
        lastmod: urlMeta.lastModified,
        changefreq: urlInfo.changefreq,
        priority: urlInfo.priority,
      });
      urlSet.add(url);
    }
  }

  // 如果今天需要更新，从 API 获取新数据并添加缓存中不存在的 URL
  if (shouldUpdate) {
    // homepage for locale
    const homeUrl = `${domain}/${locale}`;
    const homeLast = getOrCreateUrlTimestamp(meta, homeUrl, new Date());
    if (!urlSet.has(homeUrl)) {
      urlEntries.push({ loc: homeUrl, lastmod: homeLast.toISOString(), changefreq: 'daily', priority: '1.0' });
      urlSet.add(homeUrl);
    }

    try {
      const homeListResponse = await apiClient.getHomeList(locale);
      const homeList = homeListResponse?.data || [];

      for (const home of homeList) {
        if (!home?.id) continue;
        const homePath = formatRoutePath(home.title, home.id);
        const storyUrl = `${domain}/${locale}/stories/${homePath}`;
        const storyLast = getOrCreateUrlTimestamp(meta, storyUrl, new Date());
        if (!urlSet.has(storyUrl)) {
          urlEntries.push({ loc: storyUrl, lastmod: storyLast.toISOString(), changefreq: 'daily', priority: '0.8' });
          urlSet.add(storyUrl);
        }

        try {
          const homeDetailResponse = await apiClient.getHomeDetail(home.id, locale);
          const homeData = homeDetailResponse?.data;
          const columnList = homeData?.columnList || [];

          const novels: NovelItem[] = [];
          for (const column of columnList) {
            const list = column?.novelList || [];
            for (const n of list) if (n?.id && !novelIdSet.has(String(n.id))) {
              novels.push(n);
              novelIdSet.add(String(n.id));
            }
          }

          const limitedNovels = novels.slice(0, MAX_NOVELS_PER_LOCALE);

          const novelEntries = limitedNovels
            .map(novel => {
              if (!novel?.id) return null;
              const novelId = novel.id;
              const novelTitle = novel.title || (novel as { name?: string }).name || '';
              const novelPath = formatRoutePath(novelTitle, novelId, SeoPageType.NOVEL_DETAIL);
              const novelUrl = `${domain}/${locale}/novel/${novelPath}`;
              const novelInitial = getValidDate((novel as any).lastChapterUpdateTime);
              const novelLast = getOrCreateUrlTimestamp(meta, novelUrl, novelInitial);
              if (!urlSet.has(novelUrl)) {
                urlEntries.push({ loc: novelUrl, lastmod: novelLast.toISOString(), changefreq: 'weekly', priority: '0.9' });
                urlSet.add(novelUrl);
              }
              return { novelId, novelPath, novelLast };
            })
            .filter((x): x is { novelId: string; novelPath: string; novelLast: Date } => Boolean(x));

          await runWithConcurrency(novelEntries, NOVEL_CHAPTER_CONCURRENCY, async ({ novelId, novelPath, novelLast }) => {
            try {
              const chapterListResponse = await apiClient.getNovelChapterList(novelId, locale, CHAPTER_PAGE_SIZE);
              const chapters = chapterListResponse?.data?.list || [];
              const unlocked = chapters.filter((ch: any) => ch?.id && ((ch.unlockStatus === 1) || (ch.subUnlockStatus && ch.subUnlockStatus > 0))).slice(0, MAX_CHAPTERS_PER_NOVEL);
              for (const ch of unlocked) {
                const chPath = formatRoutePath(replaceChapterTitle(ch, locale), ch.id, SeoPageType.CHAPTER_DETAIL);
                const chUrl = `${domain}/${locale}/novel/${novelPath}/${chPath}`;
                const chInitial = getValidDate(ch?.updateTime, novelLast);
                const chLast = getOrCreateUrlTimestamp(meta, chUrl, chInitial);
                if (!urlSet.has(chUrl)) {
                  urlEntries.push({ loc: chUrl, lastmod: chLast.toISOString(), changefreq: 'monthly', priority: '0.8' });
                  urlSet.add(chUrl);
                }
              }
            } catch {}
          });
        } catch {}
      }
    } catch {}
  }

  // 保存元数据
  await writeMetadata(meta);

  return buildUrlSetXml(urlEntries);
}

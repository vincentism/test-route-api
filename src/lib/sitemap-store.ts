import fs from 'node:fs/promises';
import path from 'node:path';

export type SitemapUrlMeta = {
  firstGeneratedAt: string;
  lastModified: string;
  canonical?: string; // 规范 URL，仅用于输出，key 仍为纯 ID
};

export type SitemapMetadata = {
  version: number;
  lastFullGenerationAt?: string;
  /**
   * 每个语言的每日更新时间：key = locale，value = ISO 日期
   */
  dailyUpdateAt?: Record<string, string>;
  urls: Record<string, SitemapUrlMeta>;
};

const METADATA_PATH = path.join(process.cwd(), 'data', 'sitemap-metadata.json');

async function ensureDirExists(filePath: string) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
}

/**
 * 生成 URL 的唯一标识 key（纯 ID 格式）
 * 从完整 URL 中提取核心部分（去除标题），生成规范的 key
 * 格式：{domain}/{locale} 或 {domain}/{locale}/{type}/{id}
 * 
 * 例如：
 * - 输入："https://example.com/en/novel/my-title_123/chapter-title_456"
 * - 输出："https://example.com/en/novel/123/456"
 */
export function generateUrlKey(url: string): string {
  try {
    const urlObj = new URL(url);
    const domain = `${urlObj.protocol}//${urlObj.host}`;
    const pathParts = urlObj.pathname.split('/').filter(Boolean);
    
    if (pathParts.length === 0) {
      return domain;
    }
    
    const locale = pathParts[0];
    
    if (pathParts.length === 1) {
      // 首页：domain/locale
      return `${domain}/${locale}`;
    }
    
    const type = pathParts[1];
    
    // 从第三部分开始，提取所有的 ID（从 xxx_id 格式中提取）
    const ids: string[] = [];
    for (let i = 2; i < pathParts.length; i++) {
      const part = pathParts[i];
      // 提取 _id 格式中的 id（最后一个下划线后的部分）
      const lastUnderscoreIndex = part.lastIndexOf('_');
      if (lastUnderscoreIndex !== -1) {
        const id = part.slice(lastUnderscoreIndex + 1);
        if (id) {
          ids.push(id);
        }
      }
    }
    
    // 构建不含标题的 key
    if (ids.length === 0) {
      return `${domain}/${locale}/${type}`;
    }
    
    return `${domain}/${locale}/${type}/${ids.join('/')}`;
  } catch (e) {
    console.error('Failed to generate URL key:', e);
    return url;
  }
}

export async function readMetadata(): Promise<SitemapMetadata> {
  try {
    const buf = await fs.readFile(METADATA_PATH, 'utf-8');
    const data = JSON.parse(buf) as SitemapMetadata;
    if (!data.version || !data.urls) return { version: 1, urls: {} };
    return data;
  } catch {
    return { version: 1, urls: {} };
  }
}

export async function writeMetadata(meta: SitemapMetadata): Promise<void> {
  await ensureDirExists(METADATA_PATH);
  await fs.writeFile(METADATA_PATH, JSON.stringify(meta, null, 2), 'utf-8');
}

export function getOrCreateTimestamp(meta: SitemapMetadata, key: string, proposed?: Date): Date {
  const existing = meta.urls[key];
  if (existing?.lastModified) return new Date(existing.lastModified);
  const now = proposed instanceof Date && !Number.isNaN(proposed.getTime()) ? proposed : new Date();
  const iso = now.toISOString();
  meta.urls[key] = { firstGeneratedAt: iso, lastModified: iso };
  return new Date(iso);
}

export function updateTimestamp(meta: SitemapMetadata, key: string, newDate: Date): void {
  const iso = newDate.toISOString();
  const existing = meta.urls[key];
  if (existing) {
    meta.urls[key] = { firstGeneratedAt: existing.firstGeneratedAt || iso, lastModified: iso, canonical: existing.canonical };
  } else {
    meta.urls[key] = { firstGeneratedAt: iso, lastModified: iso };
  }
}

/**
 * 设置/更新 URL 的 canonical，并返回对应时间戳
 */
export function setCanonicalAndTimestamp(meta: SitemapMetadata, key: string, canonical: string, proposed?: Date): Date {
  const ts = getOrCreateTimestamp(meta, key, proposed);
  const existing = meta.urls[key];
  meta.urls[key] = {
    firstGeneratedAt: existing?.firstGeneratedAt || ts.toISOString(),
    lastModified: ts.toISOString(),
    canonical,
  };
  return ts;
}

export function setLastFullGeneration(meta: SitemapMetadata, at?: Date) {
  meta.lastFullGenerationAt = (at || new Date()).toISOString();
}

/**
 * 检查今天是否已经更新过
 * 如果今天还没有更新，返回 true 并更新 lastDailyUpdateAt
 */
export function shouldUpdateToday(meta: SitemapMetadata, locale: string): boolean {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (!meta.dailyUpdateAt) {
    meta.dailyUpdateAt = {};
  }

  const prevIso = meta.dailyUpdateAt[locale];
  if (!prevIso) {
    meta.dailyUpdateAt[locale] = today.toISOString();
    return true;
  }

  const lastUpdate = new Date(prevIso);
  const lastUpdateDate = new Date(lastUpdate.getFullYear(), lastUpdate.getMonth(), lastUpdate.getDate());

  if (lastUpdateDate.getTime() === today.getTime()) {
    return false;
  }

  meta.dailyUpdateAt[locale] = today.toISOString();
  return true;
}

/**
 * 获取今天的日期（用于 lastModified）
 */
export function getTodayDate(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

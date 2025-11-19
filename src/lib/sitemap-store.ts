import fs from 'node:fs/promises';
import path from 'node:path';

export type SitemapUrlMeta = {
  firstGeneratedAt: string;
  lastModified: string;
};

export type SitemapMetadata = {
  version: number;
  lastFullGenerationAt?: string;
  urls: Record<string, SitemapUrlMeta>;
};

const METADATA_PATH = path.join(process.cwd(), 'data', 'sitemap-metadata.json');

async function ensureDirExists(filePath: string) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
}

export function generateUrlKey(url: string) {
  return url;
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
    meta.urls[key] = { firstGeneratedAt: existing.firstGeneratedAt || iso, lastModified: iso };
  } else {
    meta.urls[key] = { firstGeneratedAt: iso, lastModified: iso };
  }
}

export function setLastFullGeneration(meta: SitemapMetadata, at?: Date) {
  meta.lastFullGenerationAt = (at || new Date()).toISOString();
}

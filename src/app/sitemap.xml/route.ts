import { NextResponse } from 'next/server';
import { getSupportedLocales, getDefaultLocale } from '@/lib/i18n';
import { configService } from '@/lib/config-service';
import { buildSitemapIndexXml } from '@/lib/sitemap-generator';
import { readMetadata, getTodayDate, generateUrlKey, getOrCreateTimestamp } from '@/lib/sitemap-store';

const domain = process.env.NEXT_PUBLIC_BASE_URL;

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * 返回 sitemapindex XML，列出 home 与各语言 sitemap。
 * 保持为 XML 字符串，避免再走 MetadataRoute 的数组解析。
 */
export async function GET() {
  const items: { loc: string; lastmod: string }[] = [];

  try {
    await configService.getConfig();
    const locales = getSupportedLocales();
    const meta = await readMetadata();
    const today = getTodayDate();

    // home sitemap
    const homeLoc = `${domain}/sitemap-home.xml`;
    const homeKey = generateUrlKey(homeLoc);
    const homeLast = getOrCreateTimestamp(meta, homeKey, today).toISOString();
    items.push({ loc: homeLoc, lastmod: homeLast });

    // locale sitemaps
    for (const locale of locales) {
      const loc = `${domain}/sitemap-${locale}.xml`;
      const key = generateUrlKey(loc);
      const last = getOrCreateTimestamp(meta, key, today).toISOString();
      items.push({ loc, lastmod: last });
    }
  } catch (error) {
    // fallback: 至少返回默认语言，确保不抛 data.some
    console.error('Error generating sitemap index:', error);
    const defaultLocale = getDefaultLocale();
    const todayIso = getTodayDate().toISOString();
    items.push({ loc: `${domain}/sitemap-${defaultLocale}.xml`, lastmod: todayIso });
  }

  const xml = buildSitemapIndexXml(items);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}


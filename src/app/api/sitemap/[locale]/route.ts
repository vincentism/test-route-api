import { NextResponse } from 'next/server';
import { generateLocaleSitemap, buildUrlSetXml, inferUrlMetadata } from '@/lib/sitemap-generator';
import { getSupportedLocales } from '@/lib/i18n';
import { readMetadata, shouldUpdateToday } from '@/lib/sitemap-store';

export const runtime = 'nodejs';

/**
 * API: /api/sitemap/[locale]
 * 通过 rewrites 支持：
 * - /sitemap-xx.xml
 * - /sitemap-xx
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  try {
    const { locale } = await params;
    const supportedLocales = getSupportedLocales();

    if (!supportedLocales.includes(locale)) {
      return new NextResponse('Locale not found', { status: 404 });
    }

    const meta = await readMetadata();
    const needRefresh = shouldUpdateToday(meta, locale);

    // 如果今天已经生成过，直接用本地 metadata 构造 XML，避免请求外部 API
    if (!needRefresh) {
      const base = `${process.env.NEXT_PUBLIC_BASE_URL}/${locale}`;
      const seen = new Set<string>();
      const urls = Object.entries(meta.urls || {})
        .map(([key, value]) => {
          const loc = value.canonical || key;
          if (!loc.startsWith(base)) return null;
          if (seen.has(loc)) return null;
          seen.add(loc);
          const { changefreq, priority } = inferUrlMetadata(loc);
          const lastmod = value.lastModified || value.firstGeneratedAt || new Date().toISOString();
          return { loc, lastmod, changefreq, priority };
        })
        .filter((x): x is { loc: string; lastmod: string; changefreq: string; priority: string } => Boolean(x));

      if (urls.length > 0) {
        const xml = buildUrlSetXml(urls);
        return new NextResponse(xml, {
          status: 200,
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        });
      }
      // 如果缓存缺失则继续生成
    }

    const xml = await generateLocaleSitemap(locale);

    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Error generating locale sitemap:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}


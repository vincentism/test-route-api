import { NextResponse } from 'next/server';
import { getSupportedLocales } from '@/lib/i18n';
import { configService } from '@/lib/config-service';
import { readMetadata, getOrCreateTimestamp, generateUrlKey, getTodayDate } from '@/lib/sitemap-store';

const domain = process.env.NEXT_PUBLIC_BASE_URL;

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\'/g, '&apos;');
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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * 生成 home sitemap XML（包含所有语言的首页，带 alternates）
 * GET /sitemap-home.xml
 */
export async function GET() {
  try {
    await configService.getConfig();
    const locales = getSupportedLocales();
    const meta = await readMetadata();
    
    // 获取今天的日期
    const today = getTodayDate();
    
    // 生成各语言首页的 URL，包含 alternates
    const homeUrls = locales.map(l => {
      const loc = `${domain}/${l}`;
      const last = getOrCreateTimestamp(meta, generateUrlKey(loc), today).toISOString();
      const alternates = locales.map(hrefLang => ({ hreflang: hrefLang, href: `${domain}/${hrefLang}` }));
      return { loc, lastmod: last, changefreq: 'daily' as const, priority: '1.0', alternates };
    });
    
    const xml = buildUrlSetXmlWithAlternates(homeUrls);
    
    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('Error generating home sitemap:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}


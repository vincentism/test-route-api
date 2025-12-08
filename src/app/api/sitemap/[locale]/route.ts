import { NextResponse } from 'next/server';
import { generateLocaleSitemap } from '@/lib/sitemap-generator';
import { getSupportedLocales } from '@/lib/i18n';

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

    const xml = await generateLocaleSitemap(locale);

    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('Error generating locale sitemap:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}


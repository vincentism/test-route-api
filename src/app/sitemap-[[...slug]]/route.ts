import { NextResponse } from 'next/server';
import { generateLocaleSitemap } from '@/lib/sitemap-generator';
import { getSupportedLocales } from '@/lib/i18n';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * 生成单个语言的 sitemap XML（带 .xml 扩展名）
 * GET /sitemap-{locale}.xml
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  try {
    const { locale } = await params;
    const supportedLocales = getSupportedLocales();
    
    // 验证 locale 是否有效
    if (!supportedLocales.includes(locale)) {
      return new NextResponse('Locale not found', { status: 404 });
    }
    
    // 生成 sitemap XML
    const xml = await generateLocaleSitemap(locale);
    
    // 返回 XML 响应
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

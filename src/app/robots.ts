import { MetadataRoute } from 'next';

const domain = process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com';

/**
 * 生成 robots.txt
 * Next.js 会自动处理这个文件，生成 /robots.txt
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/_next/',
          '/admin/',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/api/',
          '/_next/',
          '/admin/',
        ],
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: [
          '/api/',
          '/_next/',
          '/admin/',
        ],
      },
    ],
    sitemap: `${domain}/sitemap.xml`,
  };
}


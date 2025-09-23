import { Locale, localeCountries } from '@/lib/i18n';
import { Metadata } from 'next';

interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  url?: string;
}

export function generateMetadata(
  config: SEOConfig,
  locale: Locale,
  pathname: string = ''
): Metadata {
  const country = localeCountries[locale];
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://novelmax.com';
  const fullUrl = `${baseUrl}/${locale}${pathname}`;
  
  return {
    metadataBase: new URL(baseUrl),
    title: config.title,
    description: config.description,
    keywords: config.keywords?.join(', '),
    openGraph: {
      title: config.title,
      description: config.description,
      url: fullUrl,
      siteName: 'NovelMax',
      images: config.image ? [
        {
          url: config.image,
          width: 1200,
          height: 630,
          alt: config.title,
        }
      ] : [],
      locale: `${locale}_${country}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: config.title,
      description: config.description,
      images: config.image ? [config.image] : [],
    },
    alternates: {
      canonical: fullUrl,
      languages: {
        'en': `${baseUrl}/en${pathname}`,
        'pl': `${baseUrl}/pl${pathname}`,
        'de': `${baseUrl}/de${pathname}`,
        'fr': `${baseUrl}/fr${pathname}`,
        'es': `${baseUrl}/es${pathname}`,
        'it': `${baseUrl}/it${pathname}`,
        'pt': `${baseUrl}/pt${pathname}`,
        'ru': `${baseUrl}/ru${pathname}`,
        'ja': `${baseUrl}/ja${pathname}`,
        'ko': `${baseUrl}/ko${pathname}`,
        'zh': `${baseUrl}/zh${pathname}`,
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

// 生成结构化数据
export function generateStructuredData(
  type: 'website' | 'book' | 'article',
  data: any,
  locale: Locale
) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://novelmax.com';
  
  const baseStructuredData = {
    '@context': 'https://schema.org',
    '@type': type,
    'inLanguage': locale,
    'url': `${baseUrl}/${locale}`,
  };

  switch (type) {
    case 'website':
      return {
        ...baseStructuredData,
        name: 'NovelMax',
        description: 'Download the book for free',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${baseUrl}/${locale}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      };
    
    case 'book':
      return {
        ...baseStructuredData,
        name: data.title,
        author: {
          '@type': 'Person',
          name: data.author
        },
        description: data.description,
        image: data.cover,
        bookFormat: 'EBook',
        numberOfPages: data.chapters?.length || 0,
        inLanguage: locale,
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock'
        }
      };
    
    case 'article':
      return {
        ...baseStructuredData,
        headline: data.title,
        description: data.description,
        image: data.image,
        author: {
          '@type': 'Person',
          name: data.author
        },
        datePublished: data.publishedAt,
        dateModified: data.updatedAt,
      };
    
    default:
      return baseStructuredData;
  }
}

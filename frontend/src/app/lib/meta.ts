import type { MetaDescriptor } from 'react-router';
import { APP_STORE_URL, PLAY_STORE_URL } from './links';

const BASE_URL = 'https://www.gatherrgo.com';
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image.png`;
const ORGANIZATION_ID = `${BASE_URL}/#organization`;
const WEBSITE_ID = `${BASE_URL}/#website`;

type JsonLd = Record<string, unknown>;

interface PageMeta {
  title: string;
  description: string;
  /** Path of the page. Leave out on noindex pages that have no address of their own (404). */
  path?: string;
  noIndex?: boolean;
  ogType?: 'website' | 'article';
  image?: string;
  /** Schema objects for this page, added to the Organization and WebSite every page has. */
  jsonLd?: JsonLd[];
}

const siteSchemas: JsonLd[] = [
  {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'GatherrGo',
    url: BASE_URL,
    logo: { '@type': 'ImageObject', url: `${BASE_URL}/logo.png`, width: 1042, height: 212 },
    description:
      'GatherrGo is the all-in-one group travel and event collaboration app. Plan, organize, and experience trips together — manage itineraries, store bookings, split expenses, and share memories.',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'Hello@GatherrGo.com',
      url: `${BASE_URL}/contact`,
    },
    sameAs: [
      'https://x.com/GatherrGo',
      'https://www.instagram.com/GatherrGo',
      'https://www.linkedin.com/company/gatherrgo/',
      'https://www.youtube.com/@GatherrGo',
    ],
  },
  {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${BASE_URL}/`,
    name: 'GatherrGo',
    description:
      'All-in-One Group Travel & Event Collaboration App — plan trips, manage itineraries, store bookings, split expenses, and share memories.',
    publisher: { '@id': ORGANIZATION_ID },
  },
];

/** Every tag a page needs in <head>. Each route returns this from its `meta` export. */
export function buildMeta({
  title,
  description,
  path,
  noIndex = false,
  ogType = 'website',
  image = DEFAULT_OG_IMAGE,
  jsonLd = [],
}: PageMeta): MetaDescriptor[] {
  const fullTitle = title.includes('GatherrGo') ? title : `${title} | GatherrGo`;
  const url = path && `${BASE_URL}${path}`;

  return [
    { title: fullTitle },
    { name: 'description', content: description },
    ...(url ? [{ tagName: 'link', rel: 'canonical', href: url }] : []),
    { name: 'robots', content: noIndex ? 'noindex, nofollow' : 'index, follow' },

    { property: 'og:locale', content: 'en_US' },
    { property: 'og:type', content: ogType },
    { property: 'og:site_name', content: 'GatherrGo' },
    ...(url ? [{ property: 'og:url', content: url }] : []),
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { property: 'og:image', content: image },
    { property: 'og:image:secure_url', content: image },
    // Size and type are only known for our own image, not for blog covers.
    ...(image === DEFAULT_OG_IMAGE
      ? [
          { property: 'og:image:width', content: '1200' },
          { property: 'og:image:height', content: '630' },
          { property: 'og:image:type', content: 'image/png' },
        ]
      : []),
    { property: 'og:image:alt', content: fullTitle },

    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:site', content: '@GatherrGo' },
    { name: 'twitter:creator', content: '@GatherrGo' },
    ...(url ? [{ name: 'twitter:url', content: url }] : []),
    { name: 'twitter:title', content: fullTitle },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },

    { 'script:ld+json': { '@context': 'https://schema.org', '@graph': [...siteSchemas, ...jsonLd] } },
  ];
}

export const homeSchemas: JsonLd[] = [
  {
    '@type': 'WebPage',
    '@id': `${BASE_URL}/#webpage`,
    url: `${BASE_URL}/`,
    name: 'GatherrGo — Group Travel Planning App',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
  },
  {
    '@type': 'MobileApplication',
    '@id': `${BASE_URL}/#app`,
    name: 'GatherrGo',
    description:
      'The all-in-one group travel planning app. Plan trips, coordinate itineraries, split expenses, and capture memories together.',
    applicationCategory: 'TravelApplication',
    operatingSystem: 'ANDROID, IOS',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@id': ORGANIZATION_ID },
    ...(APP_STORE_URL && { downloadUrl: APP_STORE_URL }),
    ...(PLAY_STORE_URL && { installUrl: PLAY_STORE_URL }),
  },
];

/** Dates and author are exactly what the blogs API returns. */
export function blogPostSchemas(post: {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  author: string;
  publishedAt: string;
  updatedAt?: string;
}): JsonLd[] {
  const url = `${BASE_URL}/blogs/${post.slug}`;
  return [
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: post.title,
      description: post.excerpt,
      image: post.image,
      datePublished: post.publishedAt,
      ...(post.updatedAt && { dateModified: post.updatedAt }),
      author: { '@type': 'Person', name: post.author },
      publisher: { '@id': ORGANIZATION_ID },
      isPartOf: { '@id': WEBSITE_ID },
      mainEntityOfPage: url,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blogs` },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ];
}

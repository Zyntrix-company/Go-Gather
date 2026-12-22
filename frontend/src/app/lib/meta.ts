import type { MetaDescriptor } from 'react-router';
import { APP_STORE_URL, PLAY_STORE_URL } from './links';
import { findAuthor, type TeamMember } from './team';

const BASE_URL = 'https://www.gatherrgo.com';
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image.png`;
const ORGANIZATION_ID = `${BASE_URL}/#organization`;
const WEBSITE_ID = `${BASE_URL}/#website`;

type JsonLd = Record<string, unknown>;

interface PageMeta {
  /** "{Primary keyword} – GatherrGo", 60 characters at most. */
  title: string;
  /** 120–160 characters. scripts/check-build.mjs checks both. */
  description: string;
  /** Path of the page. Leave out on noindex pages that have no address of their own (404). */
  path?: string;
  noIndex?: boolean;
  ogType?: 'website' | 'article';
  image?: string;
  /** Schema objects for this page, added to the Organization and WebSite every page has. */
  jsonLd?: JsonLd[];
}

/** What GatherrGo is, in one plain sentence each. Shown on Home and About, and used in the JSON-LD and llms.txt. */
export const DEFINITION =
  'GatherrGo is a group travel app for iPhone and Android. A group uses it to plan a trip in one shared space: the itinerary, expenses, documents, polls, notes and photos. It works for events such as birthdays and weddings too.';

const siteSchemas: JsonLd[] = [
  {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'GatherrGo',
    url: BASE_URL,
    logo: { '@type': 'ImageObject', url: `${BASE_URL}/logo.png`, width: 1042, height: 212 },
    description:
      DEFINITION,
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
      'The website of GatherrGo, a group travel app with a shared itinerary, split expenses, trip documents, polls and photos.',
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
  const url = path && `${BASE_URL}${path}`;

  return [
    { title },
    { name: 'description', content: description },
    ...(url ? [{ tagName: 'link', rel: 'canonical', href: url }] : []),
    { name: 'robots', content: noIndex ? 'noindex, nofollow' : 'index, follow' },

    { property: 'og:locale', content: 'en_US' },
    { property: 'og:type', content: ogType },
    { property: 'og:site_name', content: 'GatherrGo' },
    ...(url ? [{ property: 'og:url', content: url }] : []),
    { property: 'og:title', content: title },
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
    { property: 'og:image:alt', content: title },

    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:site', content: '@GatherrGo' },
    { name: 'twitter:creator', content: '@GatherrGo' },
    ...(url ? [{ name: 'twitter:url', content: url }] : []),
    { name: 'twitter:title', content: title },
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
    name: 'Group Trip Planner App – GatherrGo',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
  },
  {
    '@type': 'MobileApplication',
    '@id': `${BASE_URL}/#app`,
    name: 'GatherrGo',
    description: DEFINITION,
    applicationCategory: 'TravelApplication',
    operatingSystem: 'ANDROID, IOS',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@id': ORGANIZATION_ID },
    ...(APP_STORE_URL && { downloadUrl: APP_STORE_URL }),
    ...(PLAY_STORE_URL && { installUrl: PLAY_STORE_URL }),
  },
];

const breadcrumbs = (...items: [name: string, path: string][]): JsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...items].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: BASE_URL + path,
  })),
});

export type FaqItem = { q: string; a: string };

export const faqSchema = (items: FaqItem[]): JsonLd => ({
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

/** WebPage and BreadcrumbList, plus FAQPage when the page shows questions. */
export function webPageSchemas(page: {
  path: string;
  title: string;
  description: string;
  breadcrumb: string;
  faqs?: FaqItem[];
}): JsonLd[] {
  const url = BASE_URL + page.path;
  return [
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': ORGANIZATION_ID },
    },
    breadcrumbs([page.breadcrumb, page.path]),
    ...(page.faqs?.length ? [faqSchema(page.faqs)] : []),
  ];
}

const personId = (member: TeamMember) => `${BASE_URL}/authors/${member.slug}#person`;

export function authorSchemas(member: TeamMember, photoUrl: string): JsonLd[] {
  const url = `${BASE_URL}/authors/${member.slug}`;
  return [
    {
      '@type': 'ProfilePage',
      '@id': `${url}#webpage`,
      url,
      isPartOf: { '@id': WEBSITE_ID },
      mainEntity: { '@id': personId(member) },
    },
    {
      '@type': 'Person',
      '@id': personId(member),
      name: member.name,
      jobTitle: member.role,
      image: BASE_URL + photoUrl,
      url,
      worksFor: { '@id': ORGANIZATION_ID },
      ...(member.linkedIn && { sameAs: [member.linkedIn] }),
    },
    breadcrumbs(['About', '/about'], [member.name, `/authors/${member.slug}`]),
  ];
}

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
  const author = findAuthor(post.author);
  return [
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: post.title,
      description: post.excerpt,
      image: post.image,
      datePublished: post.publishedAt,
      // An older backend doesn't send updatedAt.
      dateModified: post.updatedAt ?? post.publishedAt,
      author: {
        '@type': 'Person',
        name: post.author,
        ...(author && { '@id': personId(author), url: `${BASE_URL}/authors/${author.slug}` }),
      },
      publisher: { '@id': ORGANIZATION_ID },
      isPartOf: { '@id': WEBSITE_ID },
      mainEntityOfPage: url,
    },
    breadcrumbs(['Blog', '/blogs'], [post.title, `/blogs/${post.slug}`]),
  ];
}

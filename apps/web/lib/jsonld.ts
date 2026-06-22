import { site } from '@/lib/site';
import type { Crumb } from '@/components/entity/breadcrumbs';

const abs = (path: string) => new URL(path, site.url).toString();

export function breadcrumbList(items: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: abs(c.href) } : {}),
    })),
  };
}

export function definedTerm(opts: {
  name: string;
  description?: string | null;
  url: string;
  inDefinedTermSet?: string | null;
  ipa?: string | null;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    name: opts.name,
    url: abs(opts.url),
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.inDefinedTermSet ? { inDefinedTermSet: opts.inDefinedTermSet } : {}),
  };
}

export function faqPage(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function articleSchema(opts: { title: string; description?: string | null; url: string; published?: Date | null }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    url: abs(opts.url),
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.published ? { datePublished: opts.published.toISOString() } : {}),
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: site.url,
    description: site.description,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${site.url}/names?letter={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: site.url,
  };
}

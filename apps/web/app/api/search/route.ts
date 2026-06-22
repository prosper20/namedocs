import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';

interface SortedResult {
  id: string;
  url: string;
  type: 'page' | 'heading' | 'text';
  content: string;
  breadcrumbs?: string[];
}

// Global search across names, articles, countries, languages, categories.
// Returns the SortedResult[] shape the search dialog expects (vendored UI engine).
// Currently uses case-insensitive contains; swappable for Postgres FTS later.
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('query')?.trim() ?? '';
  if (query.length < 1) return NextResponse.json([]);

  const ci = { contains: query, mode: 'insensitive' as const };

  const [names, articles, languages, countries, categories, meaningCategories] = await Promise.all([
    db.name.findMany({ where: { name: ci }, select: { slug: true, name: true, meaning: true }, take: 8, orderBy: { name: 'asc' } }),
    db.article.findMany({ where: { title: ci, status: 'PUBLISHED' }, select: { slug: true, title: true }, take: 5 }),
    db.language.findMany({ where: { name: ci }, select: { slug: true, name: true }, take: 4, orderBy: { name: 'asc' } }),
    db.country.findMany({ where: { name: ci }, select: { slug: true, name: true }, take: 4, orderBy: { name: 'asc' } }),
    db.category.findMany({ where: { name: ci }, select: { slug: true, name: true }, take: 4, orderBy: { name: 'asc' } }),
    db.meaningCategory.findMany({ where: { name: ci }, select: { slug: true, name: true }, take: 4, orderBy: { name: 'asc' } }),
  ]);

  const results: SortedResult[] = [
    ...names.map((n) => ({ id: `name-${n.slug}`, url: urlFor('name', n.slug), type: 'page' as const, content: n.name, breadcrumbs: ['Name'] })),
    ...languages.map((l) => ({ id: `lang-${l.slug}`, url: urlFor('language', l.slug), type: 'page' as const, content: `${l.name} names`, breadcrumbs: ['Language'] })),
    ...countries.map((c) => ({ id: `country-${c.slug}`, url: urlFor('country', c.slug), type: 'page' as const, content: `${c.name} names`, breadcrumbs: ['Country'] })),
    ...categories.map((c) => ({ id: `cat-${c.slug}`, url: urlFor('category', c.slug), type: 'page' as const, content: c.name, breadcrumbs: ['Category'] })),
    ...meaningCategories.map((c) => ({ id: `mc-${c.slug}`, url: urlFor('meaning', c.slug), type: 'page' as const, content: c.name, breadcrumbs: ['Meaning'] })),
    ...articles.map((a) => ({ id: `article-${a.slug}`, url: urlFor('article', a.slug), type: 'page' as const, content: a.title, breadcrumbs: ['Article'] })),
  ];

  return NextResponse.json(results);
}

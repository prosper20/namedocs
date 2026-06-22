import type { MetadataRoute } from 'next';
import { db } from '@/lib/db';
import { baseUrl } from '@/lib/metadata';
import { urlFor, type EntityKind } from '@/lib/links';

export const revalidate = 86400;

const NAMES_PER_CHUNK = 25000;
const abs = (path: string) => new URL(path, baseUrl).toString();

// Chunk 0 = static + all container entities + articles.
// Chunks 1..N = names, paginated — scales to hundreds of thousands of pages.
export async function generateSitemaps() {
  const nameCount = await db.name.count();
  const nameChunks = Math.max(1, Math.ceil(nameCount / NAMES_PER_CHUNK));
  return Array.from({ length: nameChunks + 1 }, (_, id) => ({ id }));
}

export default async function sitemap(props: {
  id: number | Promise<number>;
}): Promise<MetadataRoute.Sitemap> {
  // Next 16 passes `id` as a Promise.
  const resolved = await props.id;
  const chunk = Number.isFinite(Number(resolved)) ? Number(resolved) : 0;
  if (chunk <= 0) return baseSitemap();

  const names = await db.name.findMany({
    select: { slug: true, updatedAt: true },
    orderBy: { slug: 'asc' },
    take: NAMES_PER_CHUNK,
    skip: Math.max(0, (chunk - 1) * NAMES_PER_CHUNK),
  });
  return names.map((n) => ({
    url: abs(urlFor('name', n.slug)),
    lastModified: n.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));
}

async function baseSitemap(): Promise<MetadataRoute.Sitemap> {
  const [languages, countries, continents, families, categories, meanings, religions, articles] =
    await Promise.all([
      db.language.findMany({ select: { slug: true } }),
      db.country.findMany({ select: { slug: true } }),
      db.continent.findMany({ select: { slug: true } }),
      db.languageFamily.findMany({ select: { slug: true } }),
      db.category.findMany({ select: { slug: true } }),
      db.meaningCategory.findMany({ select: { slug: true } }),
      db.religion.findMany({ select: { slug: true } }),
      db.article.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
    ]);

  const entry = (path: string, priority = 0.7) => ({
    url: abs(path),
    changeFrequency: 'weekly' as const,
    priority,
  });

  const e = (kind: EntityKind, rows: { slug: string }[]) => rows.map((r) => entry(urlFor(kind, r.slug)));

  return [
    { url: abs('/'), priority: 1, changeFrequency: 'daily' },
    entry('/names', 0.9),
    entry('/languages', 0.8),
    entry('/countries', 0.8),
    entry('/continents', 0.8),
    entry('/language-families', 0.8),
    entry('/categories', 0.8),
    entry('/articles', 0.8),
    ...e('language', languages),
    ...e('country', countries),
    ...e('continent', continents),
    ...e('language-family', families),
    ...e('category', categories),
    ...e('meaning', meanings),
    ...e('religion', religions),
    ...articles.map((a) => ({ url: abs(urlFor('article', a.slug)), lastModified: a.updatedAt, priority: 0.7 })),
  ];
}

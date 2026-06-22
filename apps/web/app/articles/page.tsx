import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';
import { createMetadata } from '@/lib/metadata';
import { BrowseShell } from '@/components/browse/browse-shell';
import { EntityIndexList } from '@/components/browse/entity-index';

export const revalidate = 3600;
export const metadata: Metadata = createMetadata({
  title: 'Articles',
  description: 'Naming traditions, etymology and cultural guides.',
  alternates: { canonical: '/articles' },
});

export default async function ArticlesIndexPage() {
  const articles = await db.article.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { publishedAt: 'desc' },
    select: { slug: true, title: true, excerpt: true },
  });
  return (
    <BrowseShell
      title="Articles"
      description="Naming traditions, etymology, ceremonies and cultural guides."
      breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Articles' }]}
    >
      <EntityIndexList
        items={articles.map((a) => ({
          label: a.title,
          href: urlFor('article', a.slug),
          meta: a.excerpt ?? undefined,
        }))}
      />
    </BrowseShell>
  );
}

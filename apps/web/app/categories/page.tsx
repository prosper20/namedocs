import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';
import { createMetadata } from '@/lib/metadata';
import { BrowseShell } from '@/components/browse/browse-shell';
import { EntityIndexList } from '@/components/browse/entity-index';

export const revalidate = 86400;
export const metadata: Metadata = createMetadata({
  title: 'Categories',
  description: 'Browse names by category and meaning.',
  alternates: { canonical: '/categories' },
});

export default async function CategoriesIndexPage() {
  const [categories, meanings] = await Promise.all([
    db.category.findMany({ orderBy: { name: 'asc' }, select: { slug: true, name: true } }),
    db.meaningCategory.findMany({ orderBy: { name: 'asc' }, select: { slug: true, name: true } }),
  ]);
  const items = [...categories, ...meanings]
    .map((c) => ({ label: c.name, href: urlFor('category', c.slug) }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <BrowseShell
      title="Categories"
      description="Find names by gender, theme, religion and meaning."
      breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Categories' }]}
    >
      <EntityIndexList items={items} />
    </BrowseShell>
  );
}

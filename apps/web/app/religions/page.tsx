import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';
import { createMetadata } from '@/lib/metadata';
import { BrowseShell } from '@/components/browse/browse-shell';
import { EntityIndexList } from '@/components/browse/entity-index';

export const revalidate = 86400;
export const metadata: Metadata = createMetadata({
  title: 'Religions',
  description: 'Browse names by religion.',
  alternates: { canonical: '/religions' },
});

export default async function ReligionsIndexPage() {
  const religions = await db.religion.findMany({
    orderBy: { name: 'asc' },
    select: { slug: true, name: true, _count: { select: { names: true } } },
  });
  return (
    <BrowseShell
      title="Religions"
      description="Browse names by religious tradition."
      breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Religions' }]}
    >
      <EntityIndexList
        items={religions.map((r) => ({
          label: r.name,
          href: urlFor('religion', r.slug),
          meta: `${r._count.names} names`,
        }))}
      />
    </BrowseShell>
  );
}

import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';
import { createMetadata } from '@/lib/metadata';
import { BrowseShell } from '@/components/browse/browse-shell';
import { EntityIndexList } from '@/components/browse/entity-index';

export const revalidate = 86400;
export const metadata: Metadata = createMetadata({
  title: 'Continents',
  description: 'Browse names by continent.',
  alternates: { canonical: '/continents' },
});

export default async function ContinentsIndexPage() {
  const continents = await db.continent.findMany({
    orderBy: { name: 'asc' },
    select: { slug: true, name: true, _count: { select: { names: true, countries: true } } },
  });
  return (
    <BrowseShell
      title="Continents"
      description="Browse names by continent."
      breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Continents' }]}
    >
      <EntityIndexList
        items={continents.map((c) => ({
          label: c.name,
          href: urlFor('continent', c.slug),
          meta: `${c._count.countries} countries`,
        }))}
      />
    </BrowseShell>
  );
}

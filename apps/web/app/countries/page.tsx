import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';
import { createMetadata } from '@/lib/metadata';
import { BrowseShell } from '@/components/browse/browse-shell';
import { EntityIndexList } from '@/components/browse/entity-index';

export const revalidate = 86400;
export const metadata: Metadata = createMetadata({
  title: 'Countries',
  description: 'Browse names by country.',
  alternates: { canonical: '/countries' },
});

export default async function CountriesIndexPage() {
  const countries = await db.country.findMany({
    orderBy: { name: 'asc' },
    select: { slug: true, name: true, _count: { select: { names: true } } },
  });
  return (
    <BrowseShell
      title="Countries"
      description="Names grouped by country of origin."
      breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Countries' }]}
    >
      <EntityIndexList
        items={countries.map((c) => ({
          label: c.name,
          href: urlFor('country', c.slug),
          meta: `${c._count.names} names`,
        }))}
      />
    </BrowseShell>
  );
}

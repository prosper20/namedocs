import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';
import { createMetadata } from '@/lib/metadata';
import { BrowseShell } from '@/components/browse/browse-shell';
import { EntityIndexList } from '@/components/browse/entity-index';

export const revalidate = 86400;
export const metadata: Metadata = createMetadata({
  title: 'Languages',
  description: 'Browse names by language.',
  alternates: { canonical: '/languages' },
});

export default async function LanguagesIndexPage() {
  const languages = await db.language.findMany({
    orderBy: { name: 'asc' },
    select: { slug: true, name: true, _count: { select: { names: true } } },
  });
  return (
    <BrowseShell
      title="Languages"
      description="Explore names grouped by the language they come from."
      breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Languages' }]}
    >
      <EntityIndexList
        items={languages.map((l) => ({
          label: l.name,
          href: urlFor('language', l.slug),
          meta: `${l._count.names} names`,
        }))}
      />
    </BrowseShell>
  );
}

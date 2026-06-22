import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';
import { createMetadata } from '@/lib/metadata';
import { BrowseShell } from '@/components/browse/browse-shell';
import { EntityIndexList } from '@/components/browse/entity-index';

export const revalidate = 86400;
export const metadata: Metadata = createMetadata({
  title: 'Language Families',
  description: 'Browse names by language family.',
  alternates: { canonical: '/language-families' },
});

export default async function LanguageFamiliesIndexPage() {
  const families = await db.languageFamily.findMany({
    orderBy: { name: 'asc' },
    select: { slug: true, name: true, _count: { select: { languages: true } } },
  });
  return (
    <BrowseShell
      title="Language families"
      description="Trace names through the world’s language families."
      breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Language families' }]}
    >
      <EntityIndexList
        items={families.map((f) => ({
          label: f.name,
          href: urlFor('language-family', f.slug),
          meta: `${f._count.languages} languages`,
        }))}
      />
    </BrowseShell>
  );
}

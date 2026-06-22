import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLanguage } from '@/lib/queries/entity';
import { createMetadata } from '@/lib/metadata';
import { urlFor } from '@/lib/links';
import { EntityShell } from '@/components/entity/entity-shell';
import { ContainerView } from '@/components/entity/container-view';
import { buildContainerTree } from '@/components/entity/container-builders';

export const dynamicParams = true;
export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getLanguage(slug);
  if (!data) return {};
  return createMetadata({
    title: `${data.language.name} Names`,
    description:
      data.language.description ?? `Explore ${data.total} ${data.language.name} names and their meanings.`,
    alternates: { canonical: urlFor('language', slug) },
  });
}

export default async function LanguagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getLanguage(slug);
  if (!data) notFound();
  const { language, names, total } = data;

  const related = language.family
    ? [
        {
          label: 'Language family',
          links: [{ label: language.family.name, href: urlFor('language-family', language.family.slug) }],
        },
      ]
    : [];

  return (
    <EntityShell
      tree={buildContainerTree({ rootLabel: `${language.name} names`, names })}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Languages', href: '/languages' },
        { label: language.name },
      ]}
    >
      <ContainerView
        title={`${language.name} Names`}
        description={language.description}
        related={related}
        names={names}
        total={total}
      />
    </EntityShell>
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLanguageFamily } from '@/lib/queries/entity';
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
  const data = await getLanguageFamily(slug);
  if (!data) return {};
  return createMetadata({
    title: `${data.family.name} Names`,
    description:
      data.family.description ?? `Names from the ${data.family.name} language family.`,
    alternates: { canonical: urlFor('language-family', slug) },
  });
}

export default async function LanguageFamilyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getLanguageFamily(slug);
  if (!data) notFound();
  const { family, names, total } = data;

  const languageLinks = family.languages.map((l) => ({
    label: l.name,
    href: urlFor('language', l.slug),
  }));

  return (
    <EntityShell
      tree={buildContainerTree({
        rootLabel: family.name,
        names,
        folders: [{ label: 'Languages', items: languageLinks }],
      })}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Language families', href: '/language-families' },
        { label: family.name },
      ]}
    >
      <ContainerView
        title={`${family.name} Names`}
        description={family.description}
        related={[{ label: 'Languages', links: languageLinks }]}
        names={names}
        total={total}
      />
    </EntityShell>
  );
}

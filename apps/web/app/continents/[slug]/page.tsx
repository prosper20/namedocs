import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContinent } from '@/lib/queries/entity';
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
  const data = await getContinent(slug);
  if (!data) return {};
  return createMetadata({
    title: `${data.continent.name} Names`,
    description: data.continent.description ?? `Browse names from ${data.continent.name}.`,
    alternates: { canonical: urlFor('continent', slug) },
  });
}

export default async function ContinentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getContinent(slug);
  if (!data) notFound();
  const { continent, names, total } = data;

  const countryLinks = continent.countries.map((c) => ({
    label: c.name,
    href: urlFor('country', c.slug),
  }));

  return (
    <EntityShell
      tree={buildContainerTree({
        rootLabel: continent.name,
        names,
        folders: [{ label: 'Countries', items: countryLinks }],
      })}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Continents', href: '/continents' },
        { label: continent.name },
      ]}
    >
      <ContainerView
        title={`${continent.name} Names`}
        description={continent.description}
        related={[{ label: 'Countries', links: countryLinks }]}
        names={names}
        total={total}
      />
    </EntityShell>
  );
}

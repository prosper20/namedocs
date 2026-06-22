import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCountry } from '@/lib/queries/entity';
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
  const data = await getCountry(slug);
  if (!data) return {};
  return createMetadata({
    title: `${data.country.name} Names`,
    description:
      data.country.description ?? `Browse ${data.total} names from ${data.country.name}.`,
    alternates: { canonical: urlFor('country', slug) },
  });
}

export default async function CountryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getCountry(slug);
  if (!data) notFound();
  const { country, names, total } = data;

  const languageLinks = country.languages.map((cl) => ({
    label: cl.language.name,
    href: urlFor('language', cl.language.slug),
  }));

  return (
    <EntityShell
      tree={buildContainerTree({
        rootLabel: `${country.name} names`,
        names,
        folders: [{ label: 'Languages', items: languageLinks }],
      })}
      breadcrumb={[
        { label: 'Home', href: '/' },
        ...(country.continent
          ? [{ label: country.continent.name, href: urlFor('continent', country.continent.slug) }]
          : []),
        { label: 'Countries', href: '/countries' },
        { label: country.name },
      ]}
    >
      <ContainerView
        title={`${country.name} Names`}
        description={country.description}
        related={[
          ...(country.continent
            ? [{ label: 'Continent', links: [{ label: country.continent.name, href: urlFor('continent', country.continent.slug) }] }]
            : []),
          { label: 'Languages', links: languageLinks },
        ]}
        names={names}
        total={total}
      />
    </EntityShell>
  );
}

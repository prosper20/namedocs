import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getReligion } from '@/lib/queries/entity';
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
  const data = await getReligion(slug);
  if (!data) return {};
  return createMetadata({
    title: `${data.religion.name} Names`,
    description: data.religion.description ?? `Browse ${data.total} ${data.religion.name} names.`,
    alternates: { canonical: urlFor('religion', slug) },
  });
}

export default async function ReligionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getReligion(slug);
  if (!data) notFound();
  const { religion, names, total } = data;

  return (
    <EntityShell
      tree={buildContainerTree({ rootLabel: `${religion.name} names`, names })}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Religions', href: '/religions' },
        { label: religion.name },
      ]}
    >
      <ContainerView
        title={`${religion.name} Names`}
        description={religion.description}
        names={names}
        total={total}
      />
    </EntityShell>
  );
}

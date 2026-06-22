import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCategory, getMeaningCategory } from '@/lib/queries/entity';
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

// /categories/[slug] resolves either a generic Category or a MeaningCategory.
async function resolve(slug: string) {
  const cat = await getCategory(slug);
  if (cat) return { name: cat.category.name, description: cat.category.description, names: cat.names, total: cat.total };
  const meaning = await getMeaningCategory(slug);
  if (meaning)
    return { name: meaning.category.name, description: meaning.category.description, names: meaning.names, total: meaning.total };
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await resolve(slug);
  if (!data) return {};
  return createMetadata({
    title: data.name,
    description: data.description ?? `Browse ${data.total} ${data.name}.`,
    alternates: { canonical: urlFor('category', slug) },
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await resolve(slug);
  if (!data) notFound();

  return (
    <EntityShell
      tree={buildContainerTree({ rootLabel: data.name, names: data.names })}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Categories', href: '/categories' },
        { label: data.name },
      ]}
    >
      <ContainerView
        title={data.name}
        description={data.description}
        names={data.names}
        total={data.total}
      />
    </EntityShell>
  );
}

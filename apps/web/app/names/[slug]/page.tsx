import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getName, getSiblingNames } from '@/lib/queries/name';
import { createMetadata } from '@/lib/metadata';
import { EntityShell } from '@/components/entity/entity-shell';
import { NameView } from '@/components/entity/name/name-view';
import { Byline } from '@/components/entity/name/byline';
import { CommentSection } from '@/components/entity/name/comments/comment-section';
import { SaveButton } from '@/components/names/save-button';
import { JsonLd } from '@/components/seo/json-ld';
import { breadcrumbList, definedTerm, faqPage } from '@/lib/jsonld';
import { urlFor } from '@/lib/links';
import {
  buildNameBreadcrumbs,
  buildNameToc,
  buildNameTree,
} from '@/components/entity/name/name-builders';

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
  const name = await getName(slug);
  if (!name) return {};

  const title = name.seoTitle ?? `${name.name} - Meaning, Origin & Pronunciation`;
  const description =
    name.metaDescription ??
    (name.meaning ? `${name.name} means ${name.meaning}.` : `Learn about the name ${name.name}.`);

  return createMetadata({
    title,
    description,
    alternates: { canonical: `/names/${name.slug}` },
  });
}

export default async function NamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const name = await getName(slug);
  if (!name) notFound();

  const siblings = await getSiblingNames(name.languageId, name.id);
  const crumbs = buildNameBreadcrumbs(name);

  const jsonld: object[] = [
    breadcrumbList(crumbs),
    definedTerm({
      name: name.name,
      description: name.meaning,
      url: urlFor('name', name.slug),
      inDefinedTermSet: name.language?.name ?? null,
      ipa: name.ipa,
    }),
  ];
  if (name.faqs.length > 0) jsonld.push(faqPage(name.faqs));

  return (
    <EntityShell tree={buildNameTree(name, siblings)} toc={buildNameToc(name)} breadcrumb={crumbs}>
      <JsonLd data={jsonld} />
      <NameView
        name={name}
        actions={<SaveButton nameId={name.id} slug={name.slug} />}
        byline={<Byline createdBy={name.createdBy} anonymous={name.anonymous} createdAt={name.createdAt} />}
      >
        <CommentSection nameId={name.id} slug={name.slug} />
      </NameView>
    </EntityShell>
  );
}

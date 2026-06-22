import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { createMetadata } from '@/lib/metadata';
import { urlFor } from '@/lib/links';
import { BrowseShell } from '@/components/browse/browse-shell';
import { JsonLd } from '@/components/seo/json-ld';
import { articleSchema, breadcrumbList } from '@/lib/jsonld';

export const dynamicParams = true;
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

const getArticle = cache(async (slug: string) =>
  db.article.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include: { names: { include: { name: { select: { slug: true, name: true } } } } },
  }),
);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return {};
  return createMetadata({
    title: a.seoTitle ?? a.title,
    description: a.metaDescription ?? a.excerpt ?? undefined,
    alternates: { canonical: urlFor('article', slug) },
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <BrowseShell
      title={article.title}
      breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Articles', href: '/articles' }, { label: article.title }]}
    >
      <JsonLd
        data={[
          breadcrumbList([
            { label: 'Home', href: '/' },
            { label: 'Articles', href: '/articles' },
            { label: article.title },
          ]),
          articleSchema({
            title: article.title,
            description: article.excerpt,
            url: urlFor('article', article.slug),
            published: article.publishedAt,
          }),
        ]}
      />
      {article.excerpt && <p className="-mt-4 mb-6 text-lg text-fd-muted-foreground">{article.excerpt}</p>}
      <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: article.contentHtml }} />

      {article.names.length > 0 && (
        <div className="mt-10 border-t pt-6">
          <h2 className="mb-3 text-lg font-semibold">Names mentioned</h2>
          <div className="flex flex-wrap gap-2">
            {article.names.map((an) => (
              <a
                key={an.name.slug}
                href={urlFor('name', an.name.slug)}
                className="rounded-full border bg-fd-card px-3 py-1 text-sm hover:bg-fd-accent"
              >
                {an.name.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </BrowseShell>
  );
}

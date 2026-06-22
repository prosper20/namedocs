import { notFound } from 'next/navigation';
import type { JSONContent } from '@tiptap/core';
import { db } from '@/lib/db';
import { saveArticle } from '@/lib/cms/actions';
import { ArticleForm } from '@/components/cms/article-form';

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await db.article.findUnique({ where: { id } });
  if (!article) notFound();

  const action = saveArticle.bind(null, id);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Edit: {article.title}</h1>
      <ArticleForm
        action={action}
        initial={{
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          status: article.status,
          scheduledFor: article.scheduledFor ? article.scheduledFor.toISOString().slice(0, 16) : null,
          seoTitle: article.seoTitle,
          metaDescription: article.metaDescription,
          contentJson: (article.contentJson as JSONContent | null) ?? null,
        }}
      />
    </div>
  );
}

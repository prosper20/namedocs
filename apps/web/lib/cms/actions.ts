'use server';

import { revalidatePath } from 'next/cache';
import type { JSONContent } from '@tiptap/core';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/admin/guard';
import { slugify } from '@/lib/admin/registry';
import { renderArticleHtml } from '@/lib/cms/render';
import { urlFor } from '@/lib/links';

export type ArticleState = { error?: string; ok?: boolean; slug?: string };

export async function searchLinkTargets(q: string): Promise<{ label: string; href: string }[]> {
  await requireAdmin();
  if (!q.trim()) return [];
  const [names, articles] = await Promise.all([
    db.name.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, select: { slug: true, name: true }, take: 8 }),
    db.article.findMany({ where: { title: { contains: q, mode: 'insensitive' } }, select: { slug: true, title: true }, take: 5 }),
  ]);
  return [
    ...names.map((n) => ({ label: `Name: ${n.name}`, href: urlFor('name', n.slug) })),
    ...articles.map((a) => ({ label: `Article: ${a.title}`, href: urlFor('article', a.slug) })),
  ];
}

/** Extract /names/<slug> links from rendered HTML to maintain ArticleName interlinks. */
async function linkedNameIds(html: string): Promise<string[]> {
  const slugs = [...html.matchAll(/\/names\/([a-z0-9-]+)/g)].map((m) => m[1]);
  if (slugs.length === 0) return [];
  const names = await db.name.findMany({ where: { slug: { in: [...new Set(slugs)] } }, select: { id: true } });
  return names.map((n) => n.id);
}

export async function saveArticle(id: string | null, _prev: ArticleState, formData: FormData): Promise<ArticleState> {
  await requireAdmin();

  const title = String(formData.get('title') ?? '').trim();
  if (!title) return { error: 'Title is required' };
  const slug = (() => {
    const s = String(formData.get('slug') ?? '').trim();
    return s ? slugify(s) : slugify(title);
  })();

  let contentJson: JSONContent | null = null;
  const rawJson = String(formData.get('contentJson') ?? '');
  if (rawJson) {
    try {
      contentJson = JSON.parse(rawJson) as JSONContent;
    } catch {
      return { error: 'Invalid editor content' };
    }
  }
  const contentHtml = renderArticleHtml(contentJson);

  const status = (String(formData.get('status') ?? 'DRAFT') as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED');
  const scheduledForRaw = String(formData.get('scheduledFor') ?? '').trim();
  const scheduledFor = status === 'SCHEDULED' && scheduledForRaw ? new Date(scheduledForRaw) : null;
  const publishedAt = status === 'PUBLISHED' ? new Date() : null;

  const data = {
    title,
    slug,
    excerpt: (String(formData.get('excerpt') ?? '').trim() || null) as string | null,
    contentJson: contentJson ?? undefined,
    contentHtml,
    status,
    scheduledFor,
    publishedAt,
    seoTitle: (String(formData.get('seoTitle') ?? '').trim() || null) as string | null,
    metaDescription: (String(formData.get('metaDescription') ?? '').trim() || null) as string | null,
  };

  const nameIds = await linkedNameIds(contentHtml);

  try {
    let articleId = id;
    if (id) {
      await db.$transaction([
        db.articleName.deleteMany({ where: { articleId: id } }),
        db.article.update({
          where: { id },
          data: { ...data, names: { create: nameIds.map((nameId) => ({ nameId })) } },
        }),
        db.articleRevision.create({ data: { articleId: id, title, contentJson: contentJson ?? undefined } }),
      ]);
    } else {
      const created = await db.article.create({
        data: { ...data, names: { create: nameIds.map((nameId) => ({ nameId })) } },
      });
      articleId = created.id;
      await db.articleRevision.create({ data: { articleId, title, contentJson: contentJson ?? undefined } });
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Save failed';
    return { error: msg.includes('Unique constraint') ? `Slug "${slug}" already exists` : msg };
  }

  revalidatePath('/admin/articles');
  revalidatePath(`/articles/${slug}`);
  revalidatePath('/articles');
  return { ok: true, slug };
}

export async function deleteArticle(id: string): Promise<{ error?: string }> {
  await requireAdmin();
  try {
    await db.article.delete({ where: { id } });
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Delete failed' };
  }
  revalidatePath('/admin/articles');
  return {};
}

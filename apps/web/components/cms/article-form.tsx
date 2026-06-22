'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { JSONContent } from '@tiptap/core';
import { ArticleEditor } from '@/components/cms/editor';
import type { ArticleState } from '@/lib/cms/actions';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const input = 'rounded-md border bg-fd-background px-3 py-2 text-sm';

export interface ArticleInitial {
  title?: string;
  slug?: string;
  excerpt?: string | null;
  status?: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
  scheduledFor?: string | null;
  seoTitle?: string | null;
  metaDescription?: string | null;
  contentJson?: JSONContent | null;
}

export function ArticleForm({
  action,
  initial,
}: {
  action: (prev: ArticleState, fd: FormData) => Promise<ArticleState>;
  initial?: ArticleInitial;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, {});

  useEffect(() => {
    if (state.ok) {
      router.push('/admin/articles');
      router.refresh();
    }
  }, [state.ok, router]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Title *</span>
        <input name="title" required defaultValue={initial?.title ?? ''} className={input} />
      </label>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Slug</span>
          <input name="slug" defaultValue={initial?.slug ?? ''} placeholder="auto from title" className={input} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Status</span>
          <select name="status" defaultValue={initial?.status ?? 'DRAFT'} className={input}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="SCHEDULED">Scheduled</option>
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Schedule for (if scheduled)</span>
        <input
          type="datetime-local"
          name="scheduledFor"
          defaultValue={initial?.scheduledFor ?? ''}
          className={cn(input, 'max-w-xs')}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Excerpt</span>
        <textarea name="excerpt" rows={2} defaultValue={initial?.excerpt ?? ''} className={input} />
      </label>

      <div className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Content</span>
        <ArticleEditor initial={initial?.contentJson} />
      </div>

      <details className="rounded-md border p-3">
        <summary className="cursor-pointer text-sm font-medium">SEO</summary>
        <div className="mt-3 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">SEO title</span>
            <input name="seoTitle" defaultValue={initial?.seoTitle ?? ''} className={input} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Meta description</span>
            <textarea name="metaDescription" rows={2} defaultValue={initial?.metaDescription ?? ''} className={input} />
          </label>
        </div>
      </details>

      {state.error && <p className="text-sm text-fd-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: 'default' }))}>
          {pending ? 'Saving…' : 'Save'}
        </button>
        <button type="button" onClick={() => router.push('/admin/articles')} className={cn(buttonVariants({ variant: 'outline' }))}>
          Cancel
        </button>
      </div>
    </form>
  );
}

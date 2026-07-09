'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { CommentState } from '@/lib/actions/comments';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

type Action = (prev: CommentState, formData: FormData) => Promise<CommentState>;

export function CommentComposer({
  action,
  slug,
  initialBody,
  showAnonymous,
  submitLabel = 'Post comment',
  placeholder = 'Share what this name means in your dialect, its history, or a correction…',
  onDone,
  autoFocus,
}: {
  action: Action;
  slug: string;
  initialBody?: string;
  showAnonymous?: boolean;
  submitLabel?: string;
  placeholder?: string;
  onDone?: () => void;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<CommentState, FormData>(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  // Depend only on `state` - useActionState keeps a stable reference until the
  // next dispatch, so this won't refire on unrelated parent re-renders.
  useEffect(() => {
    if (state.unauthenticated) {
      toast.error('Please log in to join the discussion');
      router.push(`/login?next=/names/${slug}`);
      return;
    }
    if (state.error) {
      toast.error(state.error);
      return;
    }
    if (state.ok) {
      toast.success('Posted');
      formRef.current?.reset();
      router.refresh();
      onDone?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="not-prose flex flex-col gap-2">
      <textarea
        name="body"
        required
        rows={3}
        maxLength={4000}
        autoFocus={autoFocus}
        defaultValue={initialBody ?? ''}
        placeholder={placeholder}
        className="rounded-md border bg-fd-background px-3 py-2 text-sm"
      />
      <div className="flex items-center justify-between gap-3">
        {showAnonymous ? (
          <label className="flex items-center gap-1.5 text-xs text-fd-muted-foreground">
            <input type="checkbox" name="anonymous" /> Post anonymously
          </label>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          {onDone && (
            <button type="button" onClick={onDone} className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
              Cancel
            </button>
          )}
          <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}>
            {pending ? 'Posting…' : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

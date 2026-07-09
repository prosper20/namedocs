'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { auth } from '@/auth';

export type CommentState = { ok?: boolean; error?: string; unauthenticated?: boolean };

const MAX_BODY = 4000;

/**
 * Create a top-level comment (parentId = null) or a single-level reply. Replies
 * to replies are rejected to keep threading one level deep. Soft-auth: returns
 * `{ unauthenticated: true }` so the client can toast + redirect to login.
 */
export async function createComment(
  nameId: string,
  slug: string,
  parentId: string | null,
  _prev: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const session = await auth();
  if (!session?.user) return { unauthenticated: true };

  const body = String(formData.get('body') ?? '').trim();
  if (!body) return { error: 'Comment cannot be empty' };
  if (body.length > MAX_BODY) return { error: `Comment must be ${MAX_BODY} characters or fewer` };
  const anonymous = formData.get('anonymous') === 'on' || formData.get('anonymous') === 'true';

  if (parentId) {
    const parent = await db.comment.findUnique({
      where: { id: parentId },
      select: { nameId: true, parentId: true },
    });
    if (!parent || parent.nameId !== nameId) return { error: 'Invalid parent comment' };
    if (parent.parentId) return { error: 'Replies can only be one level deep' };
  }

  await db.comment.create({
    data: { nameId, userId: session.user.id, body, anonymous, parentId },
  });

  revalidatePath(`/names/${slug}`);
  return { ok: true };
}

/** Edit a comment's body. Author only (admins can delete but not rewrite). */
export async function editComment(
  id: string,
  slug: string,
  _prev: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const session = await auth();
  if (!session?.user) return { unauthenticated: true };

  const body = String(formData.get('body') ?? '').trim();
  if (!body) return { error: 'Comment cannot be empty' };
  if (body.length > MAX_BODY) return { error: `Comment must be ${MAX_BODY} characters or fewer` };

  const comment = await db.comment.findUnique({ where: { id }, select: { userId: true } });
  if (!comment) return { error: 'Comment not found' };
  if (comment.userId !== session.user.id) return { error: 'You can only edit your own comment' };

  await db.comment.update({ where: { id }, data: { body, editedAt: new Date() } });
  revalidatePath(`/names/${slug}`);
  return { ok: true };
}

/** Delete a comment. Author or ADMIN. Cascades to replies + votes. */
export async function deleteComment(id: string, slug: string): Promise<{ error?: string; unauthenticated?: boolean }> {
  const session = await auth();
  if (!session?.user) return { unauthenticated: true };

  const comment = await db.comment.findUnique({ where: { id }, select: { userId: true } });
  if (!comment) return { error: 'Comment not found' };
  if (comment.userId !== session.user.id && session.user.role !== 'ADMIN') {
    return { error: 'Not allowed' };
  }

  await db.comment.delete({ where: { id } });
  revalidatePath(`/names/${slug}`);
  return {};
}

'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { auth } from '@/auth';

export type VoteState = {
  score: number;
  myVote: -1 | 0 | 1;
  error?: string;
  unauthenticated?: boolean;
};

/**
 * Toggle a vote on a comment. Clicking the same direction removes the vote;
 * the opposite direction flips it. Returns the fresh score + the caller's vote.
 * Soft-auth so the client can redirect to login.
 */
export async function voteComment(
  commentId: string,
  slug: string,
  value: 1 | -1,
): Promise<VoteState> {
  const session = await auth();
  if (!session?.user) return { score: 0, myVote: 0, unauthenticated: true };
  const userId = session.user.id;

  const existing = await db.commentVote.findUnique({
    where: { userId_commentId: { userId, commentId } },
  });

  let myVote: -1 | 0 | 1 = value;
  if (existing?.value === value) {
    await db.commentVote.delete({ where: { userId_commentId: { userId, commentId } } });
    myVote = 0;
  } else if (existing) {
    await db.commentVote.update({
      where: { userId_commentId: { userId, commentId } },
      data: { value },
    });
  } else {
    await db.commentVote.create({ data: { userId, commentId, value } });
  }

  const agg = await db.commentVote.aggregate({
    where: { commentId },
    _sum: { value: true },
  });

  revalidatePath(`/names/${slug}`);
  return { score: agg._sum.value ?? 0, myVote };
}

/** Per-user context for a page's comments, fetched client-side (keeps the page ISR-cacheable). */
export type CommentContext = {
  authenticated: boolean;
  userId: string | null;
  isAdmin: boolean;
  /** commentId -> this user's current vote. */
  votes: Record<string, 1 | -1>;
  /** commentIds authored by this user (covers anonymous ones the payload hides). */
  mine: string[];
  /** Admin-only: commentId -> real author name for anonymous comments. */
  unmasked: Record<string, string>;
};

export async function getCommentContext(commentIds: string[]): Promise<CommentContext> {
  const session = await auth();
  if (!session?.user || commentIds.length === 0) {
    return { authenticated: Boolean(session?.user), userId: session?.user?.id ?? null, isAdmin: false, votes: {}, mine: [], unmasked: {} };
  }
  const userId = session.user.id;
  const isAdmin = session.user.role === 'ADMIN';

  const [voteRows, mineRows, anonRows] = await Promise.all([
    db.commentVote.findMany({
      where: { userId, commentId: { in: commentIds } },
      select: { commentId: true, value: true },
    }),
    db.comment.findMany({
      where: { userId, id: { in: commentIds } },
      select: { id: true },
    }),
    isAdmin
      ? db.comment.findMany({
          where: { id: { in: commentIds }, anonymous: true },
          select: { id: true, user: { select: { name: true, email: true } } },
        })
      : Promise.resolve([] as { id: string; user: { name: string | null; email: string } }[]),
  ]);

  const votes: Record<string, 1 | -1> = {};
  for (const v of voteRows) votes[v.commentId] = v.value === 1 ? 1 : -1;
  const unmasked: Record<string, string> = {};
  for (const a of anonRows) unmasked[a.id] = a.user.name ?? a.user.email;

  return { authenticated: true, userId, isAdmin, votes, mine: mineRows.map((m) => m.id), unmasked };
}

import { cache } from 'react';
import { db } from '@/lib/db';

/** A comment as rendered on the (publicly cached) name page. */
export type CommentNode = {
  id: string;
  parentId: string | null;
  body: string;
  createdAt: Date;
  editedAt: Date | null;
  anonymous: boolean;
  score: number;
  // Author identity is included ONLY for non-anonymous comments. For anonymous
  // comments authorId is null so the (shared, cached) payload never reveals who
  // wrote it - admins/authors unmask via `getMyCommentContext` client-side.
  authorId: string | null;
  authorName: string | null;
  authorImage: string | null;
  replies: CommentNode[];
};

/**
 * Top-level comments for a name (sorted by vote score desc, then newest) with
 * their single level of replies (sorted oldest-first). Vote score is summed
 * per comment. Safe to call inside the cached name page - it exposes no
 * viewer-specific or hidden-identity data.
 */
export const getCommentsForName = cache(async (nameId: string): Promise<CommentNode[]> => {
  const [rows, scores] = await Promise.all([
    db.comment.findMany({
      where: { nameId },
      include: { user: { select: { id: true, name: true, image: true } } },
    }),
    db.commentVote.groupBy({
      by: ['commentId'],
      where: { comment: { nameId } },
      _sum: { value: true },
    }),
  ]);

  const scoreById = new Map(scores.map((s) => [s.commentId, s._sum.value ?? 0]));

  const toNode = (r: (typeof rows)[number]): CommentNode => ({
    id: r.id,
    parentId: r.parentId,
    body: r.body,
    createdAt: r.createdAt,
    editedAt: r.editedAt,
    anonymous: r.anonymous,
    score: scoreById.get(r.id) ?? 0,
    authorId: r.anonymous ? null : r.user.id,
    authorName: r.anonymous ? null : r.user.name,
    authorImage: r.anonymous ? null : r.user.image,
    replies: [],
  });

  const nodes = new Map(rows.map((r) => [r.id, toNode(r)]));
  const top: CommentNode[] = [];
  for (const r of rows) {
    const node = nodes.get(r.id)!;
    if (r.parentId && nodes.has(r.parentId)) {
      nodes.get(r.parentId)!.replies.push(node);
    } else {
      top.push(node);
    }
  }

  top.sort((a, b) => b.score - a.score || b.createdAt.getTime() - a.createdAt.getTime());
  for (const t of top) t.replies.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  return top;
});

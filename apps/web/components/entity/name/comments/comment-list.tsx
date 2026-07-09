'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { CommentNode } from '@/lib/queries/comments';
import { getCommentContext, type CommentContext } from '@/lib/actions/comment-votes';
import { createComment, editComment, deleteComment } from '@/lib/actions/comments';
import { CommentVote } from './comment-vote';
import { CommentComposer } from './comment-composer';

function flatten(nodes: CommentNode[]): CommentNode[] {
  return nodes.flatMap((n) => [n, ...n.replies]);
}

const fmtDate = (d: Date) =>
  new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

export function CommentList({
  nameId,
  slug,
  comments,
}: {
  nameId: string;
  slug: string;
  comments: CommentNode[];
}) {
  const router = useRouter();
  const [ctx, setCtx] = useState<CommentContext | null>(null);

  const ids = useMemo(() => flatten(comments).map((c) => c.id), [comments]);
  const idsKey = ids.join(',');

  // Per-user state (votes, ownership, admin unmasking) fetched client-side so
  // the name page itself stays statically cached (ISR).
  useEffect(() => {
    let active = true;
    getCommentContext(ids).then((c) => {
      if (active) setCtx(c);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  if (comments.length === 0) {
    return <p className="not-prose text-sm text-fd-muted-foreground">No comments yet - be the first to weigh in.</p>;
  }

  return (
    <div className="not-prose flex flex-col gap-6">
      {comments.map((c) => (
        <CommentItem key={c.id} comment={c} nameId={nameId} slug={slug} ctx={ctx} onChanged={() => router.refresh()} />
      ))}
    </div>
  );
}

function authorLabel(comment: CommentNode, ctx: CommentContext | null): string {
  if (!comment.anonymous) return comment.authorName ?? 'User';
  if (ctx?.unmasked[comment.id]) return `${ctx.unmasked[comment.id]} (anonymous)`;
  if (ctx?.mine.includes(comment.id)) return 'You (anonymous)';
  return 'Anonymous';
}

function CommentItem({
  comment,
  nameId,
  slug,
  ctx,
  onChanged,
  isReply,
}: {
  comment: CommentNode;
  nameId: string;
  slug: string;
  ctx: CommentContext | null;
  onChanged: () => void;
  isReply?: boolean;
}) {
  const router = useRouter();
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();

  const isMine = comment.authorId ? comment.authorId === ctx?.userId : Boolean(ctx?.mine.includes(comment.id));
  const canDelete = isMine || Boolean(ctx?.isAdmin);
  const myVote = ctx?.votes[comment.id] ?? 0;

  const remove = () =>
    start(async () => {
      const res = await deleteComment(comment.id, slug);
      if (res.unauthenticated) {
        router.push(`/login?next=/names/${slug}`);
        return;
      }
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success('Comment deleted');
      onChanged();
    });

  return (
    <div className="flex gap-3">
      <CommentVote commentId={comment.id} slug={slug} initialScore={comment.score} myVote={myVote} />
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">{authorLabel(comment, ctx)}</span>
          <span className="text-xs text-fd-muted-foreground">{fmtDate(comment.createdAt)}</span>
          {comment.editedAt && <span className="text-xs text-fd-muted-foreground">(edited)</span>}
        </div>

        {editing ? (
          <div className="mt-2">
            <CommentComposer
              action={editComment.bind(null, comment.id, slug)}
              slug={slug}
              initialBody={comment.body}
              submitLabel="Save"
              autoFocus
              onDone={() => {
                setEditing(false);
                onChanged();
              }}
            />
          </div>
        ) : (
          <p className="mt-1 whitespace-pre-wrap text-sm">{comment.body}</p>
        )}

        {!editing && (
          <div className="mt-1 flex gap-3 text-xs text-fd-muted-foreground">
            {!isReply && (
              <button type="button" onClick={() => setReplying((v) => !v)} className="hover:text-fd-foreground">
                Reply
              </button>
            )}
            {isMine && (
              <button type="button" onClick={() => setEditing(true)} className="hover:text-fd-foreground">
                Edit
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                disabled={pending}
                onClick={remove}
                className="hover:text-fd-destructive"
              >
                Delete
              </button>
            )}
          </div>
        )}

        {replying && (
          <div className="mt-3">
            <CommentComposer
              action={createComment.bind(null, nameId, slug, comment.id)}
              slug={slug}
              showAnonymous
              submitLabel="Reply"
              placeholder="Write a reply…"
              autoFocus
              onDone={() => {
                setReplying(false);
                onChanged();
              }}
            />
          </div>
        )}

        {comment.replies.length > 0 && (
          <div className="mt-4 flex flex-col gap-4 border-l pl-4">
            {comment.replies.map((r) => (
              <CommentItem
                key={r.id}
                comment={r}
                nameId={nameId}
                slug={slug}
                ctx={ctx}
                onChanged={onChanged}
                isReply
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

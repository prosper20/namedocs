import { getCommentsForName } from '@/lib/queries/comments';
import { createComment } from '@/lib/actions/comments';
import { CommentComposer } from './comment-composer';
import { CommentList } from './comment-list';

/**
 * Server component. Fetches public-safe comment data (no viewer-specific or
 * hidden-identity fields) so it can render inside the cached name page; all
 * per-user behaviour is layered on client-side by CommentList/CommentVote.
 */
export async function CommentSection({ nameId, slug }: { nameId: string; slug: string }) {
  const comments = await getCommentsForName(nameId);
  const count = comments.reduce((n, c) => n + 1 + c.replies.length, 0);

  return (
    <section id="comments" className="mt-10">
      <h2>Discussion{count > 0 ? ` (${count})` : ''}</h2>
      <p className="text-sm text-fd-muted-foreground">
        Share meanings, dialect differences, and corrections. Be respectful.
      </p>
      <div className="not-prose my-4">
        <CommentComposer action={createComment.bind(null, nameId, slug, null)} slug={slug} showAnonymous />
      </div>
      <CommentList nameId={nameId} slug={slug} comments={comments} />
    </section>
  );
}

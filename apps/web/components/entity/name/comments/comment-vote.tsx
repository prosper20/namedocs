'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronUpIcon, ChevronDownIcon } from 'lucide-react';
import { voteComment } from '@/lib/actions/comment-votes';
import { cn } from '@/lib/cn';

export function CommentVote({
  commentId,
  slug,
  initialScore,
  myVote,
}: {
  commentId: string;
  slug: string;
  initialScore: number;
  myVote: -1 | 0 | 1;
}) {
  const router = useRouter();
  const [score, setScore] = useState(initialScore);
  const [vote, setVote] = useState<-1 | 0 | 1>(myVote);
  const [pending, start] = useTransition();

  // Sync when the per-user context finishes loading client-side.
  useEffect(() => setVote(myVote), [myVote]);
  useEffect(() => setScore(initialScore), [initialScore]);

  const cast = (dir: 1 | -1) =>
    start(async () => {
      const prevVote = vote;
      const prevScore = score;
      const nextVote: -1 | 0 | 1 = vote === dir ? 0 : dir;
      setVote(nextVote);
      setScore(prevScore + (nextVote - prevVote));

      const res = await voteComment(commentId, slug, dir);
      if (res.unauthenticated) {
        setVote(prevVote);
        setScore(prevScore);
        router.push(`/login?next=/names/${slug}`);
        return;
      }
      if (res.error) {
        setVote(prevVote);
        setScore(prevScore);
        return;
      }
      setScore(res.score);
      setVote(res.myVote);
    });

  return (
    <div className="flex flex-col items-center gap-0.5 text-fd-muted-foreground">
      <button
        type="button"
        disabled={pending}
        onClick={() => cast(1)}
        aria-label="Upvote"
        aria-pressed={vote === 1}
        className={cn('rounded p-0.5 hover:text-fd-foreground', vote === 1 && 'text-fd-primary')}
      >
        <ChevronUpIcon className="size-5" />
      </button>
      <span className={cn('text-xs font-medium tabular-nums', vote !== 0 && 'text-fd-foreground')}>
        {score}
      </span>
      <button
        type="button"
        disabled={pending}
        onClick={() => cast(-1)}
        aria-label="Downvote"
        aria-pressed={vote === -1}
        className={cn('rounded p-0.5 hover:text-fd-foreground', vote === -1 && 'text-fd-destructive')}
      >
        <ChevronDownIcon className="size-5" />
      </button>
    </div>
  );
}

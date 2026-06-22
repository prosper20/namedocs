'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { BookmarkIcon } from 'lucide-react';
import { isNameSaved, toggleSavedName } from '@/lib/actions/saved';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export function SaveButton({ nameId, slug }: { nameId: string; slug: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  // Fetched client-side so the name page stays statically cacheable (ISR).
  useEffect(() => {
    let active = true;
    isNameSaved(nameId).then((v) => {
      if (active) setSaved(v);
    });
    return () => {
      active = false;
    };
  }, [nameId]);

  return (
    <button
      disabled={pending}
      onClick={() =>
        start(async () => {
          const prev = saved;
          setSaved(!prev); // optimistic
          const res = await toggleSavedName(nameId, slug);
          if (res.unauthenticated) {
            setSaved(prev);
            router.push(`/login?next=/names/${slug}`);
            return;
          }
          if (res.error) {
            setSaved(prev);
            return;
          }
          setSaved(res.saved);
        })
      }
      className={cn(buttonVariants({ variant: saved ? 'default' : 'outline', size: 'sm' }), 'gap-1.5 not-prose')}
      aria-pressed={saved}
    >
      <BookmarkIcon className={cn('size-4', saved && 'fill-current')} />
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Trash2Icon } from 'lucide-react';

export function ConfirmDelete({ action }: { action: () => Promise<{ error?: string }> }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (!confirm('Delete this item? This cannot be undone.')) return;
        start(async () => {
          const res = await action();
          if (res?.error) alert(res.error);
          else router.refresh();
        });
      }}
      className="text-fd-muted-foreground hover:text-fd-destructive"
      aria-label="Delete"
    >
      <Trash2Icon className="size-4" />
    </button>
  );
}

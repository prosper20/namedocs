'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export function MediaUploader() {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload() {
    const file = ref.current?.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set('file', file);
    const res = await fetch('/api/media/upload', { method: 'POST', body: fd });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? 'Upload failed');
      return;
    }
    if (ref.current) ref.current.value = '';
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-fd-card p-4">
      <input ref={ref} type="file" accept="image/*" className="text-sm" />
      <button onClick={upload} disabled={busy} className={cn(buttonVariants({ variant: 'default' }), 'self-start')}>
        {busy ? 'Uploading…' : 'Upload'}
      </button>
      {error && <p className="text-sm text-fd-destructive">{error}</p>}
    </div>
  );
}

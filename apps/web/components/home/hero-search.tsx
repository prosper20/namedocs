'use client';

import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { SearchIcon } from 'lucide-react';

export function HeroSearch() {
  const { setOpenSearch } = useSearchContext();

  return (
    <button
      onClick={() => setOpenSearch(true)}
      className="group flex w-full max-w-md items-center gap-3 rounded-xl border bg-fd-card px-4 py-3 text-left text-fd-muted-foreground shadow-sm transition-colors hover:bg-fd-accent"
    >
      <SearchIcon className="size-4" />
      <span className="flex-1">Search names, languages, meanings…</span>
      <kbd className="rounded border bg-fd-background px-1.5 py-0.5 text-xs">⌘K</kbd>
    </button>
  );
}

import Link from 'next/link';
import { urlFor } from '@/lib/links';

export function NamesGrid({
  names,
}: {
  names: { slug: string; name: string; meaning: string | null }[];
}) {
  if (names.length === 0) return <p className="text-fd-muted-foreground">No names documented yet.</p>;
  return (
    <ul className="grid grid-cols-1 gap-3 not-prose sm:grid-cols-2 lg:grid-cols-3">
      {names.map((n) => (
        <li key={n.slug}>
          <Link
            href={urlFor('name', n.slug)}
            className="block rounded-lg border bg-fd-card p-3 transition-colors hover:bg-fd-accent"
          >
            <span className="font-medium">{n.name}</span>
            {n.meaning && (
              <span className="block truncate text-sm text-fd-muted-foreground">{n.meaning}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ChipLinks({ links }: { links: { label: string; href: string }[] }) {
  if (links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 not-prose">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="rounded-full border bg-fd-card px-3 py-1 text-sm transition-colors hover:bg-fd-accent"
        >
          {l.label}
        </Link>
      ))}
    </div>
  );
}

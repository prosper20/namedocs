import type { Metadata } from 'next';
import Link from 'next/link';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';
import { createMetadata } from '@/lib/metadata';
import { BrowseShell } from '@/components/browse/browse-shell';

export const revalidate = 86400;

const PAGE_SIZE = 60;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const metadata: Metadata = createMetadata({
  title: 'Browse Names',
  description: 'Browse the NameDocs encyclopedia of names from around the world.',
  alternates: { canonical: '/names' },
});

export default async function NamesIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ letter?: string; page?: string }>;
}) {
  const { letter, page } = await searchParams;
  const activeLetter = letter?.toUpperCase();
  const pageNum = Math.max(1, Number(page) || 1);

  const where = activeLetter
    ? { name: { startsWith: activeLetter, mode: 'insensitive' as const } }
    : {};

  const [names, total] = await Promise.all([
    db.name.findMany({
      where,
      select: { slug: true, name: true, meaning: true },
      orderBy: { name: 'asc' },
      take: PAGE_SIZE,
      skip: (pageNum - 1) * PAGE_SIZE,
    }),
    db.name.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const base = activeLetter ? `/names?letter=${activeLetter}&` : '/names?';

  return (
    <BrowseShell
      title="Browse names"
      description={`${total.toLocaleString()} names documented${activeLetter ? ` starting with ${activeLetter}` : ''}.`}
      breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Names' }]}
    >
      <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border bg-fd-card p-3">
        <p className="text-sm text-fd-muted-foreground">
          Can’t find a name? Add it - the next person searching will find it.
        </p>
        <Link
          href="/names/new"
          className="shrink-0 rounded-md bg-fd-primary px-3 py-1.5 text-sm font-medium text-fd-primary-foreground hover:bg-fd-primary/90"
        >
          Add a name
        </Link>
      </div>

      {/* A–Z filter */}
      <div className="mb-8 flex flex-wrap gap-1.5">
        <Link
          href="/names"
          className={`rounded-md border px-2.5 py-1 text-sm ${!activeLetter ? 'bg-fd-primary text-fd-primary-foreground' : 'hover:bg-fd-accent'}`}
        >
          All
        </Link>
        {LETTERS.map((l) => (
          <Link
            key={l}
            href={`/names?letter=${l}`}
            className={`rounded-md border px-2.5 py-1 text-sm ${activeLetter === l ? 'bg-fd-primary text-fd-primary-foreground' : 'hover:bg-fd-accent'}`}
          >
            {l}
          </Link>
        ))}
      </div>

      {names.length === 0 ? (
        <p className="text-fd-muted-foreground">No names found yet.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4 text-sm">
          {pageNum > 1 && (
            <Link href={`${base}page=${pageNum - 1}`} className="hover:underline">
              ← Previous
            </Link>
          )}
          <span className="text-fd-muted-foreground">
            Page {pageNum} of {totalPages}
          </span>
          {pageNum < totalPages && (
            <Link href={`${base}page=${pageNum + 1}`} className="hover:underline">
              Next →
            </Link>
          )}
        </div>
      )}
    </BrowseShell>
  );
}

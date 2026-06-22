import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { urlFor } from '@/lib/links';
import { NamesGrid } from '@/components/entity/names-grid';

export const metadata: Metadata = { title: 'Saved names', robots: { index: false } };

export default async function SavedPage() {
  const session = await auth();
  if (!session?.user) redirect('/login?next=/saved');

  const saved = await db.savedName.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: { name: { select: { slug: true, name: true, meaning: true } } },
  });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Saved names</h1>
      <p className="mt-2 text-fd-muted-foreground">
        {saved.length === 0
          ? 'You haven’t saved any names yet.'
          : `${saved.length} saved name${saved.length === 1 ? '' : 's'}.`}
      </p>
      <div className="mt-8">
        {saved.length === 0 ? (
          <Link href="/names" className="text-fd-primary hover:underline">
            Browse names →
          </Link>
        ) : (
          <NamesGrid names={saved.map((s) => s.name)} />
        )}
      </div>
    </main>
  );
}

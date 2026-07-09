import Link from 'next/link';
import { PlusIcon, PencilIcon } from 'lucide-react';
import { db } from '@/lib/db';
import { deleteName } from '@/lib/admin/name-actions';
import { ConfirmDelete } from '@/components/admin/confirm-delete';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const PAGE_SIZE = 50;

export default async function AdminNamesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page } = await searchParams;
  const pageNum = Math.max(1, Number(page) || 1);
  const where = q ? { name: { contains: q, mode: 'insensitive' as const } } : {};

  const [names, total] = await Promise.all([
    db.name.findMany({
      where,
      select: { id: true, name: true, slug: true, language: { select: { name: true } } },
      orderBy: { updatedAt: 'desc' },
      take: PAGE_SIZE,
      skip: (pageNum - 1) * PAGE_SIZE,
    }),
    db.name.count({ where }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Names ({total})</h1>
        <Link href="/admin/names/new" className={cn(buttonVariants({ variant: 'default' }), 'gap-1.5')}>
          <PlusIcon className="size-4" /> Add a name
        </Link>
      </div>

      <form className="mb-4">
        <input
          name="q"
          defaultValue={q ?? ''}
          placeholder="Search names…"
          className="w-full max-w-sm rounded-md border bg-fd-background px-3 py-2 text-sm"
        />
      </form>

      {names.length === 0 ? (
        <p className="text-fd-muted-foreground">No names found.</p>
      ) : (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b text-left text-fd-muted-foreground">
              <th className="py-2">Name</th>
              <th className="py-2">Language</th>
              <th className="py-2">Slug</th>
              <th className="py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {names.map((n) => (
              <tr key={n.id} className="border-b">
                <td className="py-2 font-medium">{n.name}</td>
                <td className="py-2 text-fd-muted-foreground">{n.language?.name ?? '-'}</td>
                <td className="py-2 text-fd-muted-foreground">{n.slug}</td>
                <td className="py-2">
                  <div className="flex items-center justify-end gap-3">
                    <Link href={`/admin/names/${n.id}`} className="text-fd-muted-foreground hover:text-fd-foreground">
                      <PencilIcon className="size-4" />
                    </Link>
                    <ConfirmDelete action={deleteName.bind(null, n.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center gap-4 text-sm">
          {pageNum > 1 && (
            <Link href={`/admin/names?${q ? `q=${q}&` : ''}page=${pageNum - 1}`} className="hover:underline">
              ← Previous
            </Link>
          )}
          <span className="text-fd-muted-foreground">
            Page {pageNum} of {totalPages}
          </span>
          {pageNum < totalPages && (
            <Link href={`/admin/names?${q ? `q=${q}&` : ''}page=${pageNum + 1}`} className="hover:underline">
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

import Link from 'next/link';
import { PlusIcon, PencilIcon } from 'lucide-react';
import { db } from '@/lib/db';
import { deleteArticle } from '@/lib/cms/actions';
import { ConfirmDelete } from '@/components/admin/confirm-delete';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export const dynamic = 'force-dynamic';

export default async function AdminArticlesPage() {
  const articles = await db.article.findMany({
    orderBy: { updatedAt: 'desc' },
    select: { id: true, title: true, slug: true, status: true, updatedAt: true },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Articles</h1>
        <Link href="/admin/articles/new" className={cn(buttonVariants({ variant: 'default' }), 'gap-1.5')}>
          <PlusIcon className="size-4" /> New article
        </Link>
      </div>
      {articles.length === 0 ? (
        <p className="text-fd-muted-foreground">No articles yet.</p>
      ) : (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b text-left text-fd-muted-foreground">
              <th className="py-2">Title</th>
              <th className="py-2">Status</th>
              <th className="py-2">Updated</th>
              <th className="py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.id} className="border-b">
                <td className="py-2 font-medium">{a.title}</td>
                <td className="py-2 text-fd-muted-foreground">{a.status}</td>
                <td className="py-2 text-fd-muted-foreground">{a.updatedAt.toISOString().slice(0, 10)}</td>
                <td className="py-2">
                  <div className="flex items-center justify-end gap-3">
                    <Link href={`/admin/articles/${a.id}`} className="text-fd-muted-foreground hover:text-fd-foreground">
                      <PencilIcon className="size-4" />
                    </Link>
                    <ConfirmDelete action={deleteArticle.bind(null, a.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

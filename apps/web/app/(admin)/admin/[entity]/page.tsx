import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PlusIcon, PencilIcon } from 'lucide-react';
import { getEntityConfig } from '@/lib/admin/registry';
import { listRows } from '@/lib/admin/list';
import { DeleteButton } from '@/components/admin/delete-button';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export default async function EntityListPage({ params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params;
  const config = getEntityConfig(entity);
  if (!config) notFound();

  const rows = await listRows(config.model);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{config.labelPlural}</h1>
        <Link href={`/admin/${entity}/new`} className={cn(buttonVariants({ variant: 'default' }), 'gap-1.5')}>
          <PlusIcon className="size-4" /> New {config.label.toLowerCase()}
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="text-fd-muted-foreground">No {config.labelPlural.toLowerCase()} yet.</p>
      ) : (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b text-left text-fd-muted-foreground">
              <th className="py-2">Name</th>
              <th className="py-2">Slug</th>
              <th className="py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b">
                <td className="py-2 font-medium">{r.name}</td>
                <td className="py-2 text-fd-muted-foreground">{r.slug}</td>
                <td className="py-2">
                  <div className="flex items-center justify-end gap-3">
                    <Link href={`/admin/${entity}/${r.id}`} className="text-fd-muted-foreground hover:text-fd-foreground">
                      <PencilIcon className="size-4" />
                    </Link>
                    <DeleteButton entityKey={entity} id={r.id} />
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

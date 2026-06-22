import { notFound } from 'next/navigation';
import { getEntityConfig } from '@/lib/admin/registry';
import { getOptionsFor } from '@/lib/admin/options';
import { getRow } from '@/lib/admin/list';
import { saveEntity } from '@/lib/admin/actions';
import { EntityForm } from '@/components/admin/entity-form';

export default async function EditEntityPage({
  params,
}: {
  params: Promise<{ entity: string; id: string }>;
}) {
  const { entity, id } = await params;
  const config = getEntityConfig(entity);
  if (!config) notFound();

  const [row, options] = await Promise.all([getRow(config.model, id), getOptionsFor(config)]);
  if (!row) notFound();

  const action = saveEntity.bind(null, entity, id);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">
        Edit {config.label.toLowerCase()}: {String(row.name ?? '')}
      </h1>
      <EntityForm
        fields={config.fields}
        options={options}
        initial={row}
        action={action}
        redirectTo={`/admin/${entity}`}
      />
    </div>
  );
}

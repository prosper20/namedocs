import { notFound } from 'next/navigation';
import { getEntityConfig } from '@/lib/admin/registry';
import { getOptionsFor } from '@/lib/admin/options';
import { saveEntity } from '@/lib/admin/actions';
import { EntityForm } from '@/components/admin/entity-form';

export default async function NewEntityPage({ params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params;
  const config = getEntityConfig(entity);
  if (!config) notFound();

  const options = await getOptionsFor(config);
  const action = saveEntity.bind(null, entity, null);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">New {config.label.toLowerCase()}</h1>
      <EntityForm fields={config.fields} options={options} action={action} redirectTo={`/admin/${entity}`} />
    </div>
  );
}

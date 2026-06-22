import { getNameOptions } from '@/lib/admin/name-options';
import { saveName } from '@/lib/admin/name-actions';
import { NameForm } from '@/components/admin/name-form';

export default async function NewNamePage() {
  const options = await getNameOptions();
  const action = saveName.bind(null, null);
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Add a name</h1>
      <NameForm action={action} options={options} />
    </div>
  );
}

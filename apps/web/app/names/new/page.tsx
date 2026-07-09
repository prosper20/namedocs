import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth/guard';
import { getNameOptions } from '@/lib/admin/name-options';
import { db } from '@/lib/db';
import { PublicNameForm } from '@/components/names/public-name-form';
import { createMetadata } from '@/lib/metadata';

export const metadata: Metadata = createMetadata({
  title: 'Add a name',
  description: 'Contribute a name to the NameDocs knowledge graph.',
});

export default async function AddNamePage() {
  await requireUser('/names/new');
  const [{ languages, countries }, families] = await Promise.all([
    getNameOptions(),
    db.languageFamily.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="mb-1 text-2xl font-semibold">Add a name</h1>
      <p className="mb-6 text-sm text-fd-muted-foreground">
        Don’t see a name? Add it and the next person will find it. If the language you need isn’t
        listed, you can add that too.
      </p>
      <PublicNameForm languages={languages} countries={countries} families={families} />
    </main>
  );
}

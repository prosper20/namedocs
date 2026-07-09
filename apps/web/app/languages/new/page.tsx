import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth/guard';
import { db } from '@/lib/db';
import { LanguageForm } from '@/components/names/add-language-inline';
import { createMetadata } from '@/lib/metadata';

export const metadata: Metadata = createMetadata({
  title: 'Add a language',
  description: 'Contribute a language to the NameDocs knowledge graph.',
});

export default async function AddLanguagePage() {
  await requireUser('/languages/new');
  const [families, countries] = await Promise.all([
    db.languageFamily.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    db.country.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      <h1 className="mb-1 text-2xl font-semibold">Add a language</h1>
      <p className="mb-6 text-sm text-fd-muted-foreground">
        Provide the language name, a short description, its family, and the countries where it’s
        spoken. It becomes available immediately.
      </p>
      <LanguageForm families={families} countries={countries} />
    </main>
  );
}

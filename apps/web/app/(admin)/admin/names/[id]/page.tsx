import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getNameOptions } from '@/lib/admin/name-options';
import { saveName } from '@/lib/admin/name-actions';
import { NameForm } from '@/components/admin/name-form';

export default async function EditNamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [name, options] = await Promise.all([
    db.name.findUnique({
      where: { id },
      include: {
        meaningCategories: { select: { categoryId: true } },
        categories: { select: { categoryId: true } },
        religions: { select: { religionId: true } },
      },
    }),
    getNameOptions(),
  ]);
  if (!name) notFound();

  const action = saveName.bind(null, id);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Edit {name.name}</h1>
      <NameForm
        action={action}
        options={options}
        isEdit
        initial={{
          name: name.name,
          slug: name.slug,
          meaning: name.meaning,
          origin: name.origin,
          pronunciation: name.pronunciation,
          ipa: name.ipa,
          history: name.history,
          usage: name.usage,
          seoTitle: name.seoTitle,
          metaDescription: name.metaDescription,
          genders: name.genders,
          languageId: name.languageId,
          countryId: name.countryId,
          meaningCategoryIds: name.meaningCategories.map((m) => m.categoryId),
          categoryIds: name.categories.map((c) => c.categoryId),
          religionIds: name.religions.map((r) => r.religionId),
        }}
      />
    </div>
  );
}

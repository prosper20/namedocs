'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/admin/guard';
import { slugify } from '@/lib/admin/registry';

export type NameActionState = { error?: string; ok?: boolean; createdSlug?: string };

const GENDERS = ['MALE', 'FEMALE', 'UNISEX'] as const;

export async function deleteName(id: string): Promise<{ error?: string }> {
  await requireAdmin();
  try {
    await db.name.delete({ where: { id } });
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Delete failed' };
  }
  revalidatePath('/admin/names');
  return {};
}

export async function saveName(
  id: string | null,
  _prev: NameActionState,
  formData: FormData,
): Promise<NameActionState> {
  await requireAdmin();

  const name = String(formData.get('name') ?? '').trim();
  if (!name) return { error: 'Name is required' };
  const slug = (() => {
    const s = String(formData.get('slug') ?? '').trim();
    return s ? slugify(s) : slugify(name);
  })();

  const str = (k: string) => {
    const v = String(formData.get(k) ?? '').trim();
    return v.length ? v : null;
  };
  const ids = (k: string) => formData.getAll(k).map(String).filter(Boolean);
  const genders = formData.getAll('genders').map(String).filter((g) => GENDERS.includes(g as never)) as (typeof GENDERS)[number][];

  const languageId = str('languageId');
  let countryId = str('countryId');
  let regionId: string | null = null;
  let continentId: string | null = null;

  // Derive geo from the selected country so breadcrumbs/browse stay consistent.
  if (countryId) {
    const country = await db.country.findUnique({
      where: { id: countryId },
      select: { regionId: true, continentId: true },
    });
    regionId = country?.regionId ?? null;
    continentId = country?.continentId ?? null;
  }

  // Create-on-the-fly categories (comma separated) -> generic Category.
  const newCategoryIds: string[] = [];
  for (const raw of String(formData.get('newCategories') ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const cat = await db.category.upsert({
      where: { slug: slugify(raw) },
      update: {},
      create: { slug: slugify(raw), name: raw },
    });
    newCategoryIds.push(cat.id);
  }

  const scalars = {
    name,
    slug,
    meaning: str('meaning'),
    origin: str('origin'),
    pronunciation: str('pronunciation'),
    ipa: str('ipa'),
    history: str('history'),
    usage: str('usage'),
    genders,
    languageId,
    countryId,
    regionId,
    continentId,
    seoTitle: str('seoTitle'),
    metaDescription: str('metaDescription'),
  };

  const categoryIds = [...new Set([...ids('categoryIds'), ...newCategoryIds])];
  const meaningCategoryIds = ids('meaningCategoryIds');
  const religionIds = ids('religionIds');

  try {
    if (id) {
      await db.$transaction([
        db.nameCategory.deleteMany({ where: { nameId: id } }),
        db.nameMeaningCategory.deleteMany({ where: { nameId: id } }),
        db.nameReligion.deleteMany({ where: { nameId: id } }),
        db.name.update({
          where: { id },
          data: {
            ...scalars,
            categories: { create: categoryIds.map((categoryId) => ({ categoryId })) },
            meaningCategories: { create: meaningCategoryIds.map((categoryId) => ({ categoryId })) },
            religions: { create: religionIds.map((religionId) => ({ religionId })) },
          },
        }),
      ]);
      revalidatePath(`/names/${slug}`);
    } else {
      await db.name.create({
        data: {
          ...scalars,
          categories: { create: categoryIds.map((categoryId) => ({ categoryId })) },
          meaningCategories: { create: meaningCategoryIds.map((categoryId) => ({ categoryId })) },
          religions: { create: religionIds.map((religionId) => ({ religionId })) },
        },
      });
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Save failed';
    return { error: msg.includes('Unique constraint') ? `Slug "${slug}" already exists` : msg };
  }

  revalidatePath('/admin/names');
  revalidatePath('/names');
  return { ok: true, createdSlug: slug };
}

'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { auth } from '@/auth';
import { slugify } from '@/lib/admin/registry';

export type SubmitLanguageState = {
  ok?: boolean;
  error?: string;
  languageId?: string;
  languageName?: string;
  existed?: boolean;
  unauthenticated?: boolean;
};

/**
 * Public "add a language" for authenticated users. Requires a name,
 * description, a family (existing or new), and at least one country. Goes live
 * immediately and becomes selectable in the add-name form. If the language
 * already exists it is returned as-is so the UI can just select it.
 */
export async function submitLanguage(
  _prev: SubmitLanguageState,
  formData: FormData,
): Promise<SubmitLanguageState> {
  const session = await auth();
  if (!session?.user) return { unauthenticated: true };

  const name = String(formData.get('name') ?? '').trim();
  if (!name) return { error: 'Language name is required' };
  const description = String(formData.get('description') ?? '').trim();
  if (!description) return { error: 'A short description is required' };

  const familyId = String(formData.get('familyId') ?? '').trim() || null;
  const newFamilyName = String(formData.get('newFamilyName') ?? '').trim();
  if (!familyId && !newFamilyName) {
    return { error: 'Choose a language family or add a new one' };
  }

  const countryIds = formData.getAll('countryIds').map(String).filter(Boolean);
  if (countryIds.length === 0) return { error: 'Select at least one country where it is spoken' };

  const slug = slugify(name);
  const existing = await db.language.findUnique({ where: { slug }, select: { id: true, name: true } });
  if (existing) return { ok: true, existed: true, languageId: existing.id, languageName: existing.name };

  const anonymous = formData.get('anonymous') === 'on' || formData.get('anonymous') === 'true';

  try {
    const language = await db.$transaction(async (tx) => {
      let resolvedFamilyId = familyId;
      if (!resolvedFamilyId && newFamilyName) {
        const family = await tx.languageFamily.upsert({
          where: { slug: slugify(newFamilyName) },
          update: {},
          create: { slug: slugify(newFamilyName), name: newFamilyName },
        });
        resolvedFamilyId = family.id;
      }

      const created = await tx.language.create({
        data: {
          slug,
          name,
          description,
          familyId: resolvedFamilyId,
          createdById: session.user.id,
          anonymous,
        },
      });

      await tx.countryLanguage.createMany({
        data: countryIds.map((countryId) => ({ countryId, languageId: created.id })),
        skipDuplicates: true,
      });

      return created;
    });

    revalidatePath('/languages');
    revalidatePath('/names/new');
    return { ok: true, languageId: language.id, languageName: language.name };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Could not add the language' };
  }
}

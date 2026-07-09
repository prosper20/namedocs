'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { auth } from '@/auth';
import { slugify } from '@/lib/admin/registry';
import { normalizeName } from '@/lib/normalize';

export type SubmitNameState = {
  ok?: boolean;
  error?: string;
  createdSlug?: string;
  duplicateSlug?: string;
  unauthenticated?: boolean;
};

const GENDERS = ['MALE', 'FEMALE', 'UNISEX'] as const;

function isUniqueError(e: unknown): boolean {
  return Boolean(e && typeof e === 'object' && 'code' in e && (e as { code?: string }).code === 'P2002');
}

/** Find a free slug, appending -2, -3, … on collision. */
async function freeSlug(base: string): Promise<string> {
  let slug = base;
  for (let n = 2; n < 50; n++) {
    const taken = await db.name.findUnique({ where: { slug }, select: { id: true } });
    if (!taken) return slug;
    slug = `${base}-${n}`;
  }
  return `${base}-${Date.now()}`;
}

/**
 * Public "add a name" submission for authenticated users. Names go live
 * immediately. Duplicate detection matches spelling case-insensitively but
 * accent-sensitively ("José" == "josé", "José" != "Jose") - the friendly
 * pre-check plus the unique `nameNormalized` column as a race-proof backstop.
 */
export async function submitName(
  _prev: SubmitNameState,
  formData: FormData,
): Promise<SubmitNameState> {
  const session = await auth();
  if (!session?.user) return { unauthenticated: true };

  const name = String(formData.get('name') ?? '').trim();
  if (!name) return { error: 'Name is required' };
  if (name.length > 120) return { error: 'Name is too long' };

  const normalized = normalizeName(name);

  // Friendly pre-check (case-insensitive, accent-sensitive).
  const existing = await db.name.findFirst({
    where: { name: { equals: name, mode: 'insensitive' } },
    select: { slug: true },
  });
  if (existing) return { duplicateSlug: existing.slug };

  const str = (k: string) => {
    const v = String(formData.get(k) ?? '').trim();
    return v.length ? v : null;
  };
  const genders = formData
    .getAll('genders')
    .map(String)
    .filter((g) => GENDERS.includes(g as never)) as (typeof GENDERS)[number][];

  const languageId = str('languageId');
  const countryId = str('countryId');
  let regionId: string | null = null;
  let continentId: string | null = null;
  if (countryId) {
    const country = await db.country.findUnique({
      where: { id: countryId },
      select: { regionId: true, continentId: true },
    });
    regionId = country?.regionId ?? null;
    continentId = country?.continentId ?? null;
  }

  const anonymous = formData.get('anonymous') === 'on' || formData.get('anonymous') === 'true';
  const slug = await freeSlug(slugify(name));

  try {
    await db.name.create({
      data: {
        name,
        slug,
        nameNormalized: normalized,
        meaning: str('meaning'),
        origin: str('origin'),
        pronunciation: str('pronunciation'),
        ipa: str('ipa'),
        genders,
        languageId,
        countryId,
        regionId,
        continentId,
        createdById: session.user.id,
        anonymous,
      },
    });
  } catch (e) {
    if (isUniqueError(e)) {
      // Lost a race - someone just created the same spelling. Surface it.
      const winner = await db.name.findFirst({
        where: { nameNormalized: normalized },
        select: { slug: true },
      });
      if (winner) return { duplicateSlug: winner.slug };
      return { error: 'That name was just added. Please try again.' };
    }
    return { error: e instanceof Error ? e.message : 'Could not save the name' };
  }

  revalidatePath('/names');
  return { ok: true, createdSlug: slug };
}

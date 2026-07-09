import { db } from '@/lib/db';
import { slugify } from '@/lib/admin/registry';
import type { ProcessedRow } from '@/lib/import/process';

export interface CommitResult {
  inserted: number;
  updated: number;
  skipped: number;
  report: { index: number; name: string; message: string }[];
}

export async function commitNameRows(rows: ProcessedRow[]): Promise<CommitResult> {
  let inserted = 0;
  let updated = 0;
  const report: CommitResult['report'] = [];

  // Resolve helpers (cached within this commit).
  const langCache = new Map<string, string | null>();
  const countryCache = new Map<string, { id: string; regionId: string | null; continentId: string | null } | null>();
  const catCache = new Map<string, string>();
  const meaningCache = new Map<string, string>();

  async function langId(slug: string | null) {
    if (!slug) return null;
    if (!langCache.has(slug)) {
      const l = await db.language.findUnique({ where: { slug }, select: { id: true } });
      langCache.set(slug, l?.id ?? null);
    }
    return langCache.get(slug) ?? null;
  }
  async function country(slug: string | null) {
    if (!slug) return null;
    if (!countryCache.has(slug)) {
      const c = await db.country.findUnique({ where: { slug }, select: { id: true, regionId: true, continentId: true } });
      countryCache.set(slug, c ?? null);
    }
    return countryCache.get(slug) ?? null;
  }
  async function categoryId(name: string) {
    const slug = slugify(name);
    if (!catCache.has(slug)) {
      const c = await db.category.upsert({ where: { slug }, update: {}, create: { slug, name } });
      catCache.set(slug, c.id);
    }
    return catCache.get(slug)!;
  }
  async function meaningCategoryId(name: string) {
    const slug = slugify(name);
    if (!meaningCache.has(slug)) {
      const c = await db.meaningCategory.upsert({ where: { slug }, update: {}, create: { slug, name } });
      meaningCache.set(slug, c.id);
    }
    return meaningCache.get(slug)!;
  }

  for (const row of rows) {
    if (row.status === 'error' || !row.data) {
      report.push({ index: row.index, name: row.name, message: row.message ?? 'Skipped' });
      continue;
    }
    const d = row.data;
    try {
      const languageId = await langId(d.languageSlug);
      const c = await country(d.countrySlug);
      const categoryIds = [...new Set(await Promise.all(d.categoryNames.map(categoryId)))];
      const meaningIds = [...new Set(await Promise.all(d.meaningCategoryNames.map(meaningCategoryId)))];

      const scalars = {
        name: d.name,
        slug: d.slug,
        meaning: d.meaning,
        origin: d.origin,
        pronunciation: d.pronunciation,
        ipa: d.ipa,
        genders: d.genders,
        languageId,
        countryId: c?.id ?? null,
        regionId: c?.regionId ?? null,
        continentId: c?.continentId ?? null,
      };

      if (row.status === 'update') {
        const existing = await db.name.findUnique({ where: { slug: d.slug }, select: { id: true } });
        if (!existing) {
          // race / created since preview - treat as insert
          await createName(scalars, categoryIds, meaningIds);
          inserted++;
        } else {
          await db.$transaction([
            db.nameCategory.deleteMany({ where: { nameId: existing.id } }),
            db.nameMeaningCategory.deleteMany({ where: { nameId: existing.id } }),
            db.name.update({
              where: { id: existing.id },
              data: {
                ...scalars,
                categories: { create: categoryIds.map((categoryId) => ({ categoryId })) },
                meaningCategories: { create: meaningIds.map((categoryId) => ({ categoryId })) },
              },
            }),
          ]);
          updated++;
        }
      } else {
        await createName(scalars, categoryIds, meaningIds);
        inserted++;
      }
    } catch (e) {
      report.push({ index: row.index, name: row.name, message: e instanceof Error ? e.message : 'Insert failed' });
    }
  }

  return { inserted, updated, skipped: report.length, report };
}

function createName(scalars: Record<string, unknown>, categoryIds: string[], meaningIds: string[]) {
  return db.name.create({
    data: {
      ...(scalars as { name: string; slug: string }),
      categories: { create: categoryIds.map((categoryId) => ({ categoryId })) },
      meaningCategories: { create: meaningIds.map((categoryId) => ({ categoryId })) },
    },
  });
}

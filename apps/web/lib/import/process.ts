import { db } from '@/lib/db';
import { slugify } from '@/lib/admin/registry';
import type { RawRow } from '@/lib/import/parse';

export type RowStatus = 'new' | 'update' | 'error';

export interface ProcessedRow {
  index: number; // 1-based row number
  name: string;
  slug: string;
  status: RowStatus;
  message?: string;
  // Resolved payload for commit (only when status !== 'error')
  data?: {
    name: string;
    slug: string;
    meaning: string | null;
    origin: string | null;
    pronunciation: string | null;
    ipa: string | null;
    genders: ('MALE' | 'FEMALE' | 'UNISEX')[];
    languageSlug: string | null;
    countrySlug: string | null;
    categoryNames: string[];
    meaningCategoryNames: string[];
  };
}

const split = (v: string) =>
  v
    .split(/[|,]/)
    .map((s) => s.trim())
    .filter(Boolean);

const GENDERS = ['MALE', 'FEMALE', 'UNISEX'] as const;

/**
 * Validate + classify rows for a name import. Resolves language/country slugs and
 * detects duplicates by name slug (new vs update). Pure-ish: only reads from DB.
 */
export async function processNameRows(rows: RawRow[]): Promise<ProcessedRow[]> {
  // Preload existing slugs + valid language/country slugs for validation.
  const [existing, languages, countries] = await Promise.all([
    db.name.findMany({ select: { slug: true } }),
    db.language.findMany({ select: { slug: true } }),
    db.country.findMany({ select: { slug: true } }),
  ]);
  const existingSlugs = new Set(existing.map((n) => n.slug));
  const langSlugs = new Set(languages.map((l) => l.slug));
  const countrySlugs = new Set(countries.map((c) => c.slug));
  const seenInFile = new Set<string>();

  return rows.map((row, i) => {
    const index = i + 1;
    const name = row.name ?? '';
    if (!name) {
      return { index, name: '', slug: '', status: 'error', message: 'Missing "name" column' };
    }
    const slug = row.slug ? slugify(row.slug) : slugify(name);

    if (seenInFile.has(slug)) {
      return { index, name, slug, status: 'error', message: `Duplicate slug "${slug}" within file` };
    }
    seenInFile.add(slug);

    const languageSlug = row.language ? slugify(row.language) : null;
    if (languageSlug && !langSlugs.has(languageSlug)) {
      return { index, name, slug, status: 'error', message: `Unknown language "${row.language}"` };
    }
    const countrySlug = row.country ? slugify(row.country) : null;
    if (countrySlug && !countrySlugs.has(countrySlug)) {
      return { index, name, slug, status: 'error', message: `Unknown country "${row.country}"` };
    }

    const genders = split(row.gender ?? row.genders ?? '')
      .map((g) => g.toUpperCase())
      .filter((g): g is (typeof GENDERS)[number] => GENDERS.includes(g as never));

    return {
      index,
      name,
      slug,
      status: existingSlugs.has(slug) ? 'update' : 'new',
      data: {
        name,
        slug,
        meaning: row.meaning || null,
        origin: row.origin || null,
        pronunciation: row.pronunciation || null,
        ipa: row.ipa || null,
        genders,
        languageSlug,
        countrySlug,
        categoryNames: split(row.categories ?? ''),
        meaningCategoryNames: split(row.meaningcategories ?? row['meaning categories'] ?? ''),
      },
    };
  });
}

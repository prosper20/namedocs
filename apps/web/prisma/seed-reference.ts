import { readFileSync } from 'node:fs';
import type { PrismaClient } from '@prisma/client';

// Inlined copy of the app's slugify (the seed runs standalone via node
// --experimental-strip-types and cannot resolve the "@/..." path alias).
function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function read<T>(file: string): T {
  return JSON.parse(readFileSync(new URL(`./data/${file}`, import.meta.url), 'utf8')) as T;
}

type ContinentRow = { name: string; description?: string };
type RegionRow = { name: string; continent: string };
type CountryRow = { name: string; iso2: string; region: string; continent: string };
type FamilyRow = { name: string; description?: string };
type LanguageRow = { name: string; family: string; countries: string[]; description?: string };
type TaxonomyRow = { name: string; description?: string };

/**
 * Idempotently upserts the world reference catalog - continents, regions,
 * countries (ISO), language families and languages (world + Nigerian) - plus
 * country↔language links. Safe to run in production; re-running is stable.
 * Upsert order respects required FKs: continents → regions → countries →
 * families → languages → links.
 */
export async function seedReference(db: PrismaClient) {
  const continents = read<ContinentRow[]>('continents.json');
  const regions = read<RegionRow[]>('regions.json');
  const countries = read<CountryRow[]>('countries.json');
  const families = read<FamilyRow[]>('language-families.json');
  const languages = read<LanguageRow[]>('languages.json');
  const meaningCategories = read<TaxonomyRow[]>('meaning-categories.json');
  const categories = read<TaxonomyRow[]>('categories.json');
  const religions = read<TaxonomyRow[]>('religions.json');

  // Continents
  const continentIdByName = new Map<string, string>();
  for (const c of continents) {
    const slug = slugify(c.name);
    const row = await db.continent.upsert({
      where: { slug },
      update: { name: c.name, description: c.description ?? null },
      create: { slug, name: c.name, description: c.description ?? null },
    });
    continentIdByName.set(c.name, row.id);
  }

  // Regions (subregions)
  const regionIdByName = new Map<string, string>();
  for (const r of regions) {
    const slug = slugify(r.name);
    const continentId = continentIdByName.get(r.continent)!;
    const row = await db.region.upsert({
      where: { slug },
      update: { name: r.name, continentId },
      create: { slug, name: r.name, continentId },
    });
    regionIdByName.set(r.name, row.id);
  }

  // Countries
  const countryIdByIso2 = new Map<string, string>();
  for (const c of countries) {
    const slug = slugify(c.name);
    const continentId = continentIdByName.get(c.continent)!;
    const regionId = regionIdByName.get(c.region) ?? null;
    const row = await db.country.upsert({
      where: { slug },
      update: { name: c.name, iso2: c.iso2, regionId, continentId },
      create: { slug, name: c.name, iso2: c.iso2, regionId, continentId },
    });
    countryIdByIso2.set(c.iso2, row.id);
  }

  // Language families
  const familyIdByName = new Map<string, string>();
  for (const f of families) {
    const slug = slugify(f.name);
    const row = await db.languageFamily.upsert({
      where: { slug },
      update: { name: f.name, description: f.description ?? null },
      create: { slug, name: f.name, description: f.description ?? null },
    });
    familyIdByName.set(f.name, row.id);
  }

  // Languages + country links
  for (const l of languages) {
    const slug = slugify(l.name);
    const familyId = familyIdByName.get(l.family) ?? null;
    const lang = await db.language.upsert({
      where: { slug },
      update: { name: l.name, familyId, description: l.description ?? null },
      create: { slug, name: l.name, familyId, description: l.description ?? null },
    });
    const links = l.countries
      .map((iso2) => countryIdByIso2.get(iso2))
      .filter((id): id is string => Boolean(id))
      .map((countryId) => ({ countryId, languageId: lang.id }));
    if (links.length) {
      await db.countryLanguage.createMany({ data: links, skipDuplicates: true });
    }
  }

  // Meaning categories ("Names Meaning X"). Flat; slugs are all `names-meaning-*`,
  // kept distinct from Category slugs (they share the /categories/:slug namespace).
  for (const m of meaningCategories) {
    const slug = slugify(m.name);
    await db.meaningCategory.upsert({
      where: { slug },
      update: { name: m.name, description: m.description ?? null },
      create: { slug, name: m.name, description: m.description ?? null },
    });
  }

  // Thematic categories (Traditional, Royal, Nature, …). Flat - parentId/kind unset.
  for (const c of categories) {
    const slug = slugify(c.name);
    await db.category.upsert({
      where: { slug },
      update: { name: c.name, description: c.description ?? null },
      create: { slug, name: c.name, description: c.description ?? null },
    });
  }

  // Religions / faith traditions.
  for (const r of religions) {
    const slug = slugify(r.name);
    await db.religion.upsert({
      where: { slug },
      update: { name: r.name, description: r.description ?? null },
      create: { slug, name: r.name, description: r.description ?? null },
    });
  }

  console.log(
    `Seeded reference data: ${continents.length} continents, ${regions.length} regions, ` +
      `${countries.length} countries, ${families.length} families, ${languages.length} languages, ` +
      `${meaningCategories.length} meaning categories, ${categories.length} categories, ${religions.length} religions.`,
  );
}

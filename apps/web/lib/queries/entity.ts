import { cache } from 'react';
import { db } from '@/lib/db';

const NAME_SELECT = { slug: true, name: true, meaning: true } as const;
const SAMPLE = 60;

export const getLanguage = cache(async (slug: string) => {
  const language = await db.language.findUnique({
    where: { slug },
    include: { family: true },
  });
  if (!language) return null;
  const [names, total] = await Promise.all([
    db.name.findMany({ where: { languageId: language.id }, select: NAME_SELECT, orderBy: { name: 'asc' }, take: SAMPLE }),
    db.name.count({ where: { languageId: language.id } }),
  ]);
  return { language, names, total };
});

export const getCountry = cache(async (slug: string) => {
  const country = await db.country.findUnique({
    where: { slug },
    include: { continent: true, region: true, languages: { include: { language: true } } },
  });
  if (!country) return null;
  const [names, total] = await Promise.all([
    db.name.findMany({ where: { countryId: country.id }, select: NAME_SELECT, orderBy: { name: 'asc' }, take: SAMPLE }),
    db.name.count({ where: { countryId: country.id } }),
  ]);
  return { country, names, total };
});

export const getContinent = cache(async (slug: string) => {
  const continent = await db.continent.findUnique({
    where: { slug },
    include: { regions: true, countries: { orderBy: { name: 'asc' } } },
  });
  if (!continent) return null;
  const [names, total] = await Promise.all([
    db.name.findMany({ where: { continentId: continent.id }, select: NAME_SELECT, orderBy: { name: 'asc' }, take: SAMPLE }),
    db.name.count({ where: { continentId: continent.id } }),
  ]);
  return { continent, names, total };
});

export const getLanguageFamily = cache(async (slug: string) => {
  const family = await db.languageFamily.findUnique({
    where: { slug },
    include: { languages: { orderBy: { name: 'asc' } } },
  });
  if (!family) return null;
  const where = { language: { familyId: family.id } };
  const [names, total] = await Promise.all([
    db.name.findMany({ where, select: NAME_SELECT, orderBy: { name: 'asc' }, take: SAMPLE }),
    db.name.count({ where }),
  ]);
  return { family, names, total };
});

export const getCategory = cache(async (slug: string) => {
  const category = await db.category.findUnique({
    where: { slug },
    include: { children: true, parent: true },
  });
  if (!category) return null;
  const where = { categories: { some: { categoryId: category.id } } };
  const [names, total] = await Promise.all([
    db.name.findMany({ where, select: NAME_SELECT, orderBy: { name: 'asc' }, take: SAMPLE }),
    db.name.count({ where }),
  ]);
  return { category, names, total };
});

export const getMeaningCategory = cache(async (slug: string) => {
  const category = await db.meaningCategory.findUnique({ where: { slug } });
  if (!category) return null;
  const where = { meaningCategories: { some: { categoryId: category.id } } };
  const [names, total] = await Promise.all([
    db.name.findMany({ where, select: NAME_SELECT, orderBy: { name: 'asc' }, take: SAMPLE }),
    db.name.count({ where }),
  ]);
  return { category, names, total };
});

export const getReligion = cache(async (slug: string) => {
  const religion = await db.religion.findUnique({ where: { slug } });
  if (!religion) return null;
  const where = { religions: { some: { religionId: religion.id } } };
  const [names, total] = await Promise.all([
    db.name.findMany({ where, select: NAME_SELECT, orderBy: { name: 'asc' }, take: SAMPLE }),
    db.name.count({ where }),
  ]);
  return { religion, names, total };
});

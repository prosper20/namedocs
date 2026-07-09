import { cache } from 'react';
import { db } from '@/lib/db';

export const getName = cache(async (slug: string) => {
  return db.name.findUnique({
    where: { slug },
    include: {
      language: { include: { family: true } },
      country: true,
      region: true,
      continent: true,
      meaningCategories: { include: { category: true } },
      categories: { include: { category: true } },
      religions: { include: { religion: true } },
      relationsFrom: { include: { to: true } },
      famousPeople: true,
      references: true,
      faqs: true,
      articles: { include: { article: true } },
      createdBy: { select: { id: true, name: true, image: true } },
    },
  });
});

export type NameWithGraph = NonNullable<Awaited<ReturnType<typeof getName>>>;

/** Sibling names in the same language for the scoped sidebar tree (bounded). */
export const getSiblingNames = cache(async (languageId: string | null, excludeId: string) => {
  if (!languageId) return [];
  return db.name.findMany({
    where: { languageId, id: { not: excludeId } },
    select: { slug: true, name: true },
    orderBy: { name: 'asc' },
    take: 40,
  });
});

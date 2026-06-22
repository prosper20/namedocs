import { db } from '@/lib/db';
import type { ModelKey } from '@/lib/admin/registry';

function delegate(model: ModelKey) {
  const map = {
    continent: db.continent,
    region: db.region,
    country: db.country,
    languageFamily: db.languageFamily,
    language: db.language,
    meaningCategory: db.meaningCategory,
    category: db.category,
    religion: db.religion,
  } as const;
  return map[model] as { findMany: Function; findUnique: Function };
}

export async function listRows(model: ModelKey) {
  return (await delegate(model).findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { name: 'asc' },
  })) as { id: string; name: string; slug: string }[];
}

export async function getRow(model: ModelKey, id: string) {
  return delegate(model).findUnique({ where: { id } }) as Promise<Record<string, unknown> | null>;
}

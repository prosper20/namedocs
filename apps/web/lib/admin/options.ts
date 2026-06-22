import { db } from '@/lib/db';
import type { EntityConfig, ModelKey } from '@/lib/admin/registry';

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
  return map[model] as { findMany: Function };
}

export type Option = { id: string; name: string };

/** Fetch select-field options for all relation fields in a config. */
export async function getOptionsFor(config: EntityConfig): Promise<Record<string, Option[]>> {
  const out: Record<string, Option[]> = {};
  for (const f of config.fields) {
    if (f.type === 'select' && f.optionsModel) {
      out[f.name] = (await delegate(f.optionsModel).findMany({
        select: { id: true, name: true },
        orderBy: { name: 'asc' },
      })) as Option[];
    }
  }
  return out;
}

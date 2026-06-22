'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/admin/guard';
import { getEntityConfig, schemaFor, slugify, type ModelKey } from '@/lib/admin/registry';

// Prisma delegate lookup. Kept explicit so the model set is auditable.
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
  return map[model] as { create: Function; update: Function; delete: Function };
}

function normalize(config: ReturnType<typeof getEntityConfig>, raw: Record<string, FormDataEntryValue>) {
  const parsed = schemaFor(config!).parse(raw);
  const data: Record<string, unknown> = {};
  for (const f of config!.fields) {
    const v = (parsed as Record<string, unknown>)[f.name];
    if (f.name === 'slug') {
      data.slug = v && String(v).length > 0 ? slugify(String(v)) : slugify(String(parsed.name ?? ''));
    } else if (f.type === 'select') {
      data[f.name] = v ? String(v) : null; // FK; empty -> null
    } else {
      const s = v == null ? null : String(v);
      data[f.name] = s && s.length > 0 ? s : f.required ? s : null;
    }
  }
  return data;
}

export type ActionState = { error?: string; ok?: boolean };

export async function saveEntity(
  entityKey: string,
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const config = getEntityConfig(entityKey);
  if (!config) return { error: 'Unknown entity' };

  const raw = Object.fromEntries(formData.entries());
  let data: Record<string, unknown>;
  try {
    data = normalize(config, raw);
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Invalid input' };
  }

  try {
    if (id) await delegate(config.model).update({ where: { id }, data });
    else await delegate(config.model).create({ data });
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Save failed' };
  }

  revalidatePath(`/admin/${entityKey}`);
  return { ok: true };
}

export async function deleteEntity(entityKey: string, id: string): Promise<ActionState> {
  await requireAdmin();
  const config = getEntityConfig(entityKey);
  if (!config) return { error: 'Unknown entity' };
  try {
    await delegate(config.model).delete({ where: { id } });
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Delete failed' };
  }
  revalidatePath(`/admin/${entityKey}`);
  return { ok: true };
}

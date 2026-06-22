import { z } from 'zod';

export type ModelKey =
  | 'continent'
  | 'region'
  | 'country'
  | 'languageFamily'
  | 'language'
  | 'meaningCategory'
  | 'category'
  | 'religion';

export type FieldType = 'text' | 'textarea' | 'slug' | 'select';

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  /** For select fields: the model whose rows are the options (value = id). */
  optionsModel?: ModelKey;
}

export interface EntityConfig {
  key: string; // url segment, e.g. "languages"
  label: string; // singular
  labelPlural: string;
  model: ModelKey;
  fields: FieldDef[];
}

const base: FieldDef[] = [
  { name: 'name', label: 'Name', type: 'text', required: true },
  { name: 'slug', label: 'Slug', type: 'slug' },
  { name: 'description', label: 'Description', type: 'textarea' },
];

export const ENTITIES: EntityConfig[] = [
  { key: 'continents', label: 'Continent', labelPlural: 'Continents', model: 'continent', fields: base },
  {
    key: 'regions',
    label: 'Region',
    labelPlural: 'Regions',
    model: 'region',
    fields: [...base, { name: 'continentId', label: 'Continent', type: 'select', required: true, optionsModel: 'continent' }],
  },
  {
    key: 'countries',
    label: 'Country',
    labelPlural: 'Countries',
    model: 'country',
    fields: [
      ...base,
      { name: 'iso2', label: 'ISO2 code', type: 'text' },
      { name: 'continentId', label: 'Continent', type: 'select', required: true, optionsModel: 'continent' },
      { name: 'regionId', label: 'Region', type: 'select', optionsModel: 'region' },
    ],
  },
  {
    key: 'language-families',
    label: 'Language family',
    labelPlural: 'Language families',
    model: 'languageFamily',
    fields: base,
  },
  {
    key: 'languages',
    label: 'Language',
    labelPlural: 'Languages',
    model: 'language',
    fields: [...base, { name: 'familyId', label: 'Language family', type: 'select', optionsModel: 'languageFamily' }],
  },
  {
    key: 'meaning-categories',
    label: 'Meaning category',
    labelPlural: 'Meaning categories',
    model: 'meaningCategory',
    fields: base,
  },
  {
    key: 'categories',
    label: 'Category',
    labelPlural: 'Categories',
    model: 'category',
    fields: [...base, { name: 'parentId', label: 'Parent category', type: 'select', optionsModel: 'category' }],
  },
  { key: 'religions', label: 'Religion', labelPlural: 'Religions', model: 'religion', fields: base },
];

export function getEntityConfig(key: string): EntityConfig | undefined {
  return ENTITIES.find((e) => e.key === key);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/** Builds a zod schema from a config's fields. */
export function schemaFor(config: EntityConfig) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of config.fields) {
    if (f.name === 'slug') {
      shape[f.name] = z.string().optional();
    } else if (f.required) {
      shape[f.name] = z.string().min(1, `${f.label} is required`);
    } else {
      shape[f.name] = z.string().optional().nullable();
    }
  }
  return z.object(shape);
}

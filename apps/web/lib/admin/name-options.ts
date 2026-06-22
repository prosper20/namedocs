import { db } from '@/lib/db';
import type { Option } from '@/lib/admin/options';

export async function getNameOptions() {
  const [languages, countries, meaningCategories, categories, religions] = await Promise.all([
    db.language.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    db.country.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    db.meaningCategory.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    db.category.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    db.religion.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
  ]);
  return { languages, countries, meaningCategories, categories, religions } as {
    languages: Option[];
    countries: Option[];
    meaningCategories: Option[];
    categories: Option[];
    religions: Option[];
  };
}

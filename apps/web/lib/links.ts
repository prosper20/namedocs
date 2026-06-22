// Canonical URL builder for every entity type — the single source of truth for
// internal links so the knowledge graph stays consistently interlinked.

export type EntityKind =
  | 'name'
  | 'language'
  | 'language-family'
  | 'country'
  | 'region'
  | 'continent'
  | 'category'
  | 'meaning'
  | 'religion'
  | 'article';

const prefix: Record<EntityKind, string> = {
  name: '/names',
  language: '/languages',
  'language-family': '/language-families',
  country: '/countries',
  region: '/regions',
  continent: '/continents',
  category: '/categories',
  meaning: '/categories',
  religion: '/religions',
  article: '/articles',
};

export function urlFor(kind: EntityKind, slug: string): string {
  return `${prefix[kind]}/${slug}`;
}

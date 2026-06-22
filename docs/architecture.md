# Architecture

NameDocs is a database-driven encyclopedia built to scale to hundreds of thousands of pages
while keeping a polished documentation-style UI.

## Monorepo layout

```
apps/web        # the NameDocs Next.js 16 application (all product code)
packages/       # vendored, Fumadocs-derived UI engine (the look & feel)
  core          # fumadocs-core   — layout primitives, search client, page-tree types
  radix-ui      # fumadocs-ui     — DocsLayout, HomeLayout, components, theming
  tailwind      # @fumadocs/tailwind — Tailwind preset / typography
  shared        # build helper for the UI package
  tsconfig      # shared TS config
```

`packages/*` is treated as a **dependency**. The app imports it as `fumadocs-ui/…` / `fumadocs-core/…`
and uses its `fd-` CSS variable theme. We rebranded everything user-facing to NameDocs but kept the
library's internal identity to avoid a risky, zero-value rename.

## Data model — a knowledge graph

`apps/web/prisma/schema.prisma`. `Name` is the hub entity, connected to:

- **Geography:** Continent → Region → Country (and `Country ↔ Language`).
- **Language:** Language → LanguageFamily.
- **Categorization:** MeaningCategory, Category (self-nesting), Religion — all many-to-many with Name.
- **Relations:** self-relations typed VARIANT / NICKNAME / RELATED / SIMILAR.
- **Content:** Articles (↔ Name), FamousPeople, References, FAQs.
- **Users:** NextAuth tables + SavedName (favorites).

`Name` also stores **denormalized** `languageId/countryId/regionId/continentId` foreign keys so
"names by language/country/continent" is a single indexed query instead of a multi-hop join. These
are derived automatically when a name is created/edited/imported (from the chosen country).

## Rendering at scale

The vendored `loader()`/page-tree builds an entire tree in memory — unusable for 100k+ pages. Instead:

- Each entity route (`app/names/[slug]`, `app/languages/[slug]`, …) sets `generateStaticParams() => []`,
  `dynamicParams = true`, and `revalidate` → **on-demand ISR**: a page renders on first request and is
  then cached; admin edits call `revalidatePath` to refresh.
- `components/entity/entity-shell.tsx` wraps the vendored `DocsLayout` + `DocsPage`, fed a **scoped**
  `PageTree.Root` built from a handful of bounded DB queries (e.g. sibling names in the same language).
- `lib/links.ts` `urlFor()` is the single source of truth for internal URLs, so the graph stays
  consistently interlinked in both directions.

## Auth

NextAuth v5 with the required edge/Node split:

- `apps/web/auth.config.ts` — edge-safe (providers + `authorized` callback); used by `proxy.ts`.
- `apps/web/auth.ts` — Node runtime: Prisma adapter, Credentials provider, bcrypt.
- `apps/web/proxy.ts` — Next 16's renamed middleware; gates `/admin` to `ADMIN` role.

## Search

`app/api/search/route.ts` queries names/articles/languages/countries/categories and returns the
`SortedResult[]` shape the vendored search dialog expects, wired into ⌘K via `components/layouts/search.tsx`.
It uses case-insensitive matching today and is isolated behind one route, so it can be swapped for
Postgres full-text/trigram search later without touching the UI.

## SEO

- `app/sitemap.ts` uses `generateSitemaps` to emit chunked sitemaps (names paginated) — scales past the
  50k-URL limit. (Next 16 passes the sitemap `id` as a Promise; the code awaits it.)
- `app/robots.ts` points at the sitemap and disallows `/admin` + `/api`.
- JSON-LD (`lib/jsonld.ts` + `components/seo/json-ld.tsx`): `DefinedTerm` + `BreadcrumbList` + `FAQPage`
  on name pages, `Article` on articles, `WebSite` + `Organization` + `SearchAction` on the home page.
- Per-page `generateMetadata` sets canonical URLs, Open Graph and Twitter cards.

## Admin, import & CMS

- Config-driven taxonomy CRUD: `lib/admin/registry.ts` + the generic `app/(admin)/admin/[entity]` routes.
- Name editor: `components/admin/name-form.tsx` (+ `lib/admin/name-actions.ts`).
- Import: `lib/import/{parse,process,commit,actions}.ts` parses CSV/XLSX in memory, validates, dedupes, previews, commits.
- Article CMS: `lib/cms/*` + `components/cms/*` (Tiptap → JSON source of truth → sanitized HTML on save).
- Scheduled publishing: `app/api/cron/publish/route.ts` + `apps/web/vercel.json`.

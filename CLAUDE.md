# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**NameDocs** — a database-driven global encyclopedia / knowledge graph of names (meanings, origins, pronunciations, naming cultures). pnpm + Turborepo monorepo. The app lives in `apps/web` (Next.js 16, App Router, Turbopack). `packages/*` is a **vendored, Fumadocs-derived UI engine** that powers the look & feel — treat it as a dependency, not as product code.

**Requires Node ≥ 24** (the corepack pnpm shim crashes on Node 20). Use pnpm via corepack.

## Commands

```bash
pnpm install
pnpm run build --filter='./packages/*'   # build the vendored UI packages (once / after changes)
pnpm --filter web dev                    # run NameDocs locally
pnpm --filter web types:check            # next typegen + tsc --noEmit
pnpm --filter web build                  # full production build (all routes)
pnpm --filter web lint                   # oxlint
pnpm run format                          # oxfmt
```

Database (Prisma + Postgres; scripts load `apps/web/.env.local` via dotenv-cli):

```bash
pnpm --filter web db:push        # sync schema to the database
pnpm --filter web db:seed        # create the admin user (ADMIN_EMAIL / ADMIN_PASSWORD)
pnpm --filter web db:seed:demo   # + sample knowledge graph (Yoruba names, etc.)
pnpm --filter web db:studio      # Prisma Studio
```

## Architecture (the big picture)

- **Knowledge graph, not a flat list.** `apps/web/prisma/schema.prisma` models `Name` as the hub linked to Language → LanguageFamily, Country → Region → Continent, MeaningCategory / Category / Religion (many-to-many), self-relations (variants/nicknames/related), Articles, FamousPeople, References, FAQs. `Name` carries **denormalized** `languageId/countryId/regionId/continentId` FKs for fast indexed browse queries.
- **Dynamic pages at scale, not static MDX.** Do NOT use the vendored `loader()`/page-tree for names (it builds the whole tree in memory). Each entity route (`/names/[slug]`, `/languages/[slug]`, …) is a thin server component: `generateStaticParams() => []`, `dynamicParams = true`, `revalidate` → ISR; it builds a small **scoped** `PageTree.Root` from indexed DB queries and renders through `components/entity/entity-shell.tsx` (wraps the vendored `DocsLayout` + `DocsPage`). `lib/links.ts` `urlFor()` is the single source of truth for internal links.
- **Auth** — NextAuth v5, edge/Node split: `apps/web/auth.config.ts` (edge-safe, Google + `authorized` gate), `apps/web/auth.ts` (Node: Prisma adapter + Credentials/bcrypt), `apps/web/proxy.ts` (Next 16's renamed middleware) guards `/admin`. Roles: `USER` / `ADMIN`.
- **Admin** at `app/(admin)/admin` — config-driven CRUD (`lib/admin/registry.ts` + generic `[entity]` routes) for taxonomy, a dedicated Name editor (`components/admin/name-form.tsx`), CSV/XLSX import (`lib/import/*`), and a Tiptap article CMS (`lib/cms/*`, `components/cms/*`).
- **Search / SEO** — `app/api/search/route.ts` (DB search → returns the `SortedResult[]` shape the vendored search dialog expects; wired to ⌘K). `app/sitemap.ts` uses `generateSitemaps` (chunked; note Next 16 passes `id` as a Promise). JSON-LD via `lib/jsonld.ts` + `components/seo/json-ld.tsx`.

## Conventions & gotchas

- The vendored UI uses the `fd-`/`--color-fd-*` CSS variable prefix and `fumadocs-ui` / `fumadocs-core` import specifiers — these are the library's identity; leave them. NameDocs branding lives in the app, `lib/site.ts`, and `lib/metadata.ts`.
- Next 16 specifics: middleware file is `proxy.ts`; `useSearchParams` needs a `<Suspense>` boundary for prerender (see `app/(auth)/login/page.tsx`).
- Tooling: **oxfmt** (format) + **oxlint** (lint), not Prettier/ESLint. Build = **tsdown** for the vendored packages.

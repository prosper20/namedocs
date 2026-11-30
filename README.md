# NameDocs

**The world's documentation for names.** A database-driven global encyclopedia and knowledge graph of
names - meanings, origins, pronunciations and naming cultures from around the world.

Built for SEO and long-term scale (hundreds of thousands of pages), with a documentation-style UI, an
admin dashboard, bulk import, an article CMS, search and structured data.

**Live:** <https://www.namedocs.online>

![NameDocs home page](docs/screenshots/home-desktop.png)

## Screenshots

| Name entry (desktop) | Home (mobile) | Name entry (mobile) |
| --- | --- | --- |
| ![Name entry](docs/screenshots/name-page-desktop.png) | <img src="docs/screenshots/home-mobile.png" width="220" alt="Home on mobile"> | <img src="docs/screenshots/name-page-mobile.png" width="220" alt="Name entry on mobile"> |

Each name page links into the knowledge graph (origin, language, language family, country, continent)
and carries breadcrumbs, structured data and a discussion thread.

## Quickstart

> Requires **Node ≥ 24** and pnpm (via corepack), plus a PostgreSQL database.

```bash
pnpm install
# create apps/web/.env.local (see below), then:
pnpm run build --filter='./packages/*'   # build the vendored UI packages
pnpm --filter web db:push                # create tables
pnpm --filter web db:seed:reference       # admin + full catalog
pnpm --filter web db:seed:demo           # optional sample names
pnpm --filter web dev                    # http://localhost:3000
```

Sign in at `/login` with your seeded `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then open `/admin`.

Full setup walkthrough: **[docs/getting-started.md](docs/getting-started.md)**.

## Minimal `apps/web/.env.local`

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require"
AUTH_SECRET="run: npx auth secret"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
ADMIN_EMAIL="admin@namedocs.online"
ADMIN_PASSWORD="change-me"
```

Optional: Google login (`AUTH_GOOGLE_ID`/`SECRET`), media uploads (`BLOB_READ_WRITE_TOKEN`), scheduled
publishing (`CRON_SECRET`), analytics/ads (`NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_CLARITY_ID`,
`NEXT_PUBLIC_ADSENSE_CLIENT` + slot IDs). Full reference: **[docs/environment.md](docs/environment.md)**.

## Scripts

Run app scripts with `pnpm --filter web <script>`:

| Script | What it does |
| --- | --- |
| `dev` | Start the dev server |
| `build` | `prisma generate` + production build |
| `start` | Run the production build |
| `types:check` | `next typegen` + `tsc --noEmit` |
| `lint` | oxlint |
| `db:push` | Sync the Prisma schema to the database |
| `db:seed` | Create the admin user |
| `db:seed:demo` | Seed sample knowledge-graph data |
| `db:studio` | Open Prisma Studio |
| `db:migrate` | Create/apply a migration |

Repo-wide: `pnpm run build --filter='./packages/*'` (vendored UI), `pnpm run format` (oxfmt),
`pnpm run types:check` (all packages).

## Project layout

```
apps/web      NameDocs application (Next.js 16, App Router) - all product code
packages/     vendored, Fumadocs-derived UI engine that powers the UI
docs/         documentation (see below)
```

## Documentation

- [Getting Started](docs/getting-started.md) - clone → running locally
- [Environment Variables](docs/environment.md) - every config value
- [Admin Guide](docs/admin-guide.md) - add names, import CSV/XLSX, write & schedule articles, media
- [Architecture](docs/architecture.md) - knowledge graph, ISR rendering, auth, search, SEO
- [Deployment](docs/deployment.md) - ship to Vercel

## Tech stack

Next.js 16 (App Router) · TypeScript · Prisma + PostgreSQL · NextAuth v5 (Google + email/password) ·
Tailwind CSS · Tiptap (article editor) · a vendored Fumadocs-derived UI library · Turborepo + pnpm.

## License

MIT - see [LICENSE](LICENSE).

## Author

Built by [Bobson Prosper Paebi](https://github.com/prosper20) · [Portfolio](https://bubstack-dev.vercel.app)

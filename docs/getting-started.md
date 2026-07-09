# Getting Started

This guide takes you from a fresh clone to a running NameDocs instance.

## Prerequisites

- **Node.js ≥ 24** - the repo's pnpm (via corepack) crashes on Node 20. Check with `node -v`.
  - With nvm: `nvm install 24 && nvm use 24` (and optionally `nvm alias default 24`).
- **pnpm** via corepack (the repo pins `pnpm@11.5.3` in `package.json`). `corepack enable` once, then use `pnpm …`.
- **A PostgreSQL database** - [Neon](https://neon.tech), [Vercel Postgres](https://vercel.com/storage/postgres), Supabase, or local Postgres.

## 1. Install

```bash
pnpm install
```

## 2. Configure environment

Create `apps/web/.env.local` (gitignored) with at least a database URL and an auth secret:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require"
AUTH_SECRET="run: npx auth secret"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"

# Optional: Google login
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""

# Seed admin credentials
ADMIN_EMAIL="admin@namedocs.online"
ADMIN_PASSWORD="change-me"
```

See **[environment.md](./environment.md)** for the full list. `apps/web/.env.example` is a template.

## 3. Build the vendored UI packages

The app imports the UI library from `packages/*`, which must be built once:

```bash
pnpm run build --filter='./packages/*'
```

## 4. Set up the database

```bash
pnpm --filter web db:push        # create the tables
pnpm --filter web db:seed        # create the admin user
pnpm --filter web db:seed:demo   # optional: sample names (Yoruba, etc.)
```

> The `db:*` scripts automatically load `apps/web/.env.local` (via dotenv-cli) - no need to export `DATABASE_URL` manually.

## 5. Run

```bash
pnpm --filter web dev
```

Open <http://localhost:3000>. Sign in at `/login` with the admin credentials you seeded, then visit `/admin`.

## Type-check & production build

```bash
pnpm --filter web types:check
pnpm --filter web build
```

## Next steps

- [Admin guide](./admin-guide.md) - add names, import CSV/XLSX, write articles.
- [Architecture](./architecture.md) - how the knowledge graph and rendering work.
- [Deployment](./deployment.md) - ship to Vercel.

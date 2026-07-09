# Deployment (Vercel)

NameDocs targets Vercel with a serverless Postgres database (Neon / Vercel Postgres / Supabase).

## 1. Database

Provision Postgres and copy its connection string. Run the schema once from your machine (pointing at
the production DB) or via a one-off job:

```bash
pnpm --filter web db:push
pnpm --filter web db:seed        # creates the admin user
```

> Don't run `db:seed:demo` against production unless you want the sample names.

## 2. Project setup on Vercel

- **Root directory:** `apps/web`.
- **Node version:** 24.x (set in Project Settings → Node.js Version, or add `"engines": { "node": ">=24" }`).
- **Build command / install:** the defaults work - the app's `build` script runs `prisma generate && next build`, and the monorepo's workspace install builds the vendored `packages/*` via Turborepo.
- **Framework preset:** Next.js.

## 3. Environment variables

Add the variables from [environment.md](./environment.md) in Project Settings → Environment Variables. At minimum:

- `DATABASE_URL`
- `AUTH_SECRET`
- `NEXT_PUBLIC_SITE_URL` (your production URL)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`

Recommended/optional: `AUTH_GOOGLE_ID` + `AUTH_GOOGLE_SECRET`, `BLOB_READ_WRITE_TOKEN` (media), `CRON_SECRET` (scheduled publishing), and the `NEXT_PUBLIC_GA_ID` / `NEXT_PUBLIC_CLARITY_ID` / `NEXT_PUBLIC_ADSENSE_*` analytics & ads IDs.

## 4. Media (Vercel Blob)

Create a Blob store in the Vercel dashboard and add its `BLOB_READ_WRITE_TOKEN`. Without it the site
runs fine; only `/admin/media` image uploads are disabled.

## 5. Scheduled article publishing (Cron)

`apps/web/vercel.json` already declares a cron hitting `/api/cron/publish` every 15 minutes, which flips
`SCHEDULED` articles whose time has arrived to `PUBLISHED`. Set `CRON_SECRET` so the endpoint only
accepts the Vercel-signed request.

## 6. Analytics & AdSense

Add the relevant `NEXT_PUBLIC_*` IDs. GA4 + Microsoft Clarity load only when their IDs are present; ad
slots render only when `NEXT_PUBLIC_ADSENSE_CLIENT` **and** the matching slot ID are set.

## Notes on caching / scale

Name and entity pages use on-demand ISR (`revalidate` + `dynamicParams`), so the first request to a new
page renders and caches it - no full rebuild is needed when content is added. Sitemaps are chunked via
`generateSitemaps` to handle very large name counts.

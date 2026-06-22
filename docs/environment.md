# Environment Variables

Set these in `apps/web/.env.local` for local development, and in your hosting provider's
environment settings for production. A template lives at `apps/web/.env.example`.

## Required

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. Used by Prisma and the app at runtime. |
| `AUTH_SECRET` | NextAuth session/JWT signing secret. Generate with `npx auth secret`. |

## Auth (optional but recommended)

| Variable | Description |
| --- | --- |
| `AUTH_GOOGLE_ID` | Google OAuth client ID. Without it, the "Continue with Google" button won't work (email/password still does). |
| `AUTH_GOOGLE_SECRET` | Google OAuth client secret. |
| `AUTH_URL` | Canonical URL of the deployment (e.g. `https://namedocs.online`). Usually inferred on Vercel. |

## Site & seeding

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public base URL used for canonical links, sitemaps and JSON-LD. Defaults to `http://localhost:3000`. |
| `ADMIN_EMAIL` | Email for the admin user created by `db:seed`. Defaults to `admin@namedocs.online`. |
| `ADMIN_PASSWORD` | Password for that admin user. **Change it.** |
| `SEED_DEMO` | When `true`, `db:seed` also inserts sample data. `db:seed:demo` sets this for you. |

## Media (Article CMS image uploads)

| Variable | Description |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token. Required for `/admin/media` uploads. Without it, the media gallery reports the token is missing; everything else works. |

## Scheduled publishing

| Variable | Description |
| --- | --- |
| `CRON_SECRET` | Secures `/api/cron/publish` (flips scheduled articles to published). When set, the cron must send `Authorization: Bearer <CRON_SECRET>`. Vercel Cron injects this automatically. |

## Analytics & ads (optional, no-op when unset)

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID (`G-XXXX`). |
| `NEXT_PUBLIC_CLARITY_ID` | Microsoft Clarity project ID. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | AdSense publisher ID (`ca-pub-…`). Ads only render when this and a slot ID are set. |
| `NEXT_PUBLIC_ADSENSE_SLOT_HEADER` | Slot ID for the header ad position. |
| `NEXT_PUBLIC_ADSENSE_SLOT_IN_CONTENT` | Slot ID for the in-content ad position. |
| `NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR` | Slot ID for the sidebar ad position. |
| `NEXT_PUBLIC_ADSENSE_SLOT_FOOTER` | Slot ID for the footer ad position. |

> Variables prefixed `NEXT_PUBLIC_` are exposed to the browser. Everything else stays server-side.

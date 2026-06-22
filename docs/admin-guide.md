# Admin Guide

Everything an editor needs to grow the encyclopedia. The admin area lives at `/admin` and is
restricted to users with the `ADMIN` role.

## Signing in

1. Go to `/login` and sign in with your admin email + password (seeded via `db:seed`), or with Google.
2. The top-right avatar menu shows an **Admin** link when you're an admin. `/admin` is also guarded by middleware — non-admins are redirected away.

To promote another user to admin: have them register at `/register`, then set their `role` to `ADMIN` (via `pnpm --filter web db:studio`, or a SQL update).

## Adding a name (~60 seconds)

1. **Admin → Names → Add a name.**
2. Fill in **Name** (slug auto-generates), **Meaning**, **Origin**, **Pronunciation/IPA**, and tick **Gender(s)**.
3. Pick **Language** and **Country** from the dropdowns. Region & continent are inferred automatically from the country, so breadcrumbs and "browse by continent" stay correct.
4. Tick existing **Meaning categories / Categories / Religions**, or type new ones in **"New categories"** (comma-separated) — they're created on save.
5. Optionally expand **History, usage & SEO**.
6. **Save**, or **Save & add another** to keep going without leaving the form.

The published page appears immediately at `/names/<slug>` with breadcrumbs, related-name chips, FAQs and structured data.

## Categories & taxonomy

Under **Admin**, the *Taxonomy* section manages Continents, Regions, Countries, Language families, Languages, Categories, Meaning categories, and Religions. Each has list / create / edit / delete. Categories are unlimited and can be created any time (including inline from the Name editor).

## Bulk import (CSV / XLSX)

**Admin → Imports.** Upload a `.csv` or `.xlsx` and you'll get a validated preview before anything is written.

Supported columns (header row, case-insensitive; values pipe- or comma-separated where noted):

| Column | Notes |
| --- | --- |
| `name` | **Required.** |
| `slug` | Optional; auto-generated from `name` if blank. |
| `meaning`, `origin`, `pronunciation`, `ipa` | Optional text. |
| `gender` | `MALE`, `FEMALE`, `UNISEX` (one or more). |
| `language` | Language **slug** (must already exist, e.g. `yoruba`). |
| `country` | Country **slug** (must already exist, e.g. `nigeria`). |
| `categories` | Category names (created on the fly). |
| `meaningCategories` | Meaning-category names (created on the fly). |

The preview marks each row **new**, **update** (slug already exists), or **error** (e.g. missing name, unknown language). Click **Commit** to apply; you'll get inserted / updated / skipped counts, and a history of past imports is recorded.

## Articles (CMS)

**Admin → Articles → New article.** A Tiptap rich-text editor supports headings, bold/italic, lists, quotes, code, links and images.

- **Internal links:** the **Internal link** toolbar button searches names & articles and inserts a link. Links to `/names/<slug>` are tracked, so each name page automatically lists the articles that mention it.
- **Status:** Draft, Published, or **Scheduled** (set a date/time). Scheduled articles go live automatically via the publish cron (see [deployment.md](./deployment.md)).
- **Revisions:** every save snapshots the content.
- **SEO:** per-article title & meta description.

Content is stored as editor JSON and rendered to sanitized HTML on save, so public article pages are fast and safe.

## Media

**Admin → Media.** Upload images (stored in Vercel Blob — requires `BLOB_READ_WRITE_TOKEN`). Copy an image URL and paste it via the editor's **Image** button. Without the token, the rest of the CMS still works; only uploads are disabled.

## Saved names (end users)

Logged-in non-admin users can **save** names from any name page (bookmark button) and review them at `/saved`.

# Youssef Ashraf — Portfolio

An Arabic-first portfolio for a full-stack developer, game maker, and automation tinkerer. Built with the Next.js App Router, Tailwind CSS v4, next-intl, and Supabase, with a mock-data mode so the whole site runs before any backend keys exist.

## Highlights

- **10 locales** — `ar`, `en`, `fr`, `es`, `de`, `ru`, `tr`, `zh`, `ja`, `hi` — each at `/{locale}` with full RTL for Arabic.
- **Editorial design system** — warm paper, near-black ink, vermilion accent, display serif + mono labels, film grain, and a dark variant.
- **Content-first pages** — hero, four featured projects, filterable archive of nine projects, project case studies, about, selected certifications, events, and a contact/booking hub.
- **Localized UI, resilient project copy** — UI strings exist in all 10 languages; project content falls back `locale → en → ar → first available`.
- **Contact pipeline** — Zod validation, in-memory rate limit, honeypot, Cloudflare Turnstile, Resend email, optional Supabase archive.
- **SEO** — per-locale metadata, hreflang alternates, Open Graph images rendered per locale, sitemap, robots, and Person JSON-LD.
- **Accessibility** — semantic landmarks, skip link, keyboard-trapped mobile menu, keyboard-navigable language menu, visible focus states, reduced-motion support. Lighthouse accessibility scores 100 on the home and project pages.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, React 19) |
| Styling | Tailwind CSS v4 with CSS custom-property tokens |
| i18n | next-intl 4 |
| Content (current) | Typed mock data in `src/data` |
| Backend (planned/ready) | Supabase Postgres, Auth, Storage |
| Email | Resend |
| Bot protection | Cloudflare Turnstile |
| Icons | lucide-react |

## Quick start

```bash
npm install
cp .env.example .env.local   # on Windows: Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The middleware redirects `/` to the best-matching locale, or `/en` if none matches.

Everything works without Supabase, Resend, or Turnstile keys. The contact form will report that email is not configured until Resend is set up.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server with Turbopack |
| `npm run build` | Production build (webpack) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |

## Environment variables

Copy `.env.example` to `.env.local` and fill only what you need.

```ini
# Public URL used for metadata, sitemap, and canonical links.
NEXT_PUBLIC_SITE_URL=https://youssefashraf.dev

# Supabase (optional until the CMS is wired).
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server-only, archives contact messages

# Contact form.
RESEND_API_KEY=
RESEND_FROM_EMAIL="Youssef <hello@youssefashraf.dev>"
CONTACT_TO_EMAIL=hello@youssefashraf.dev

# Cloudflare Turnstile.
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
```

- `NEXT_PUBLIC_SITE_URL` must be the real origin in production so canonical URLs, `sitemap.xml`, and OG URLs resolve correctly.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` or `TURNSTILE_SECRET_KEY` to the client.
- Turnstile is enforced server-side whenever `TURNSTILE_SECRET_KEY` is present.
- The contact route returns `503 not_configured` when Resend is missing, which the form surfaces as a friendly message.

## Project structure

```text
src/
  app/
    (site)/[locale]/          Localized public site
      page.tsx                Home
      work/page.tsx           Filterable archive
      work/[slug]/page.tsx    Project case study
      opengraph-image.tsx     Per-locale OG image
      not-found.tsx           Localized 404
    api/contact/route.ts      Contact form endpoint
    sitemap.ts, robots.ts
  components/
    layout/                   Header, footer, mobile nav, switchers
    sections/                 Hero, featured work, about, contact…
    ui/                       Reveal, headings, artwork
    work/                     Cards, covers, filters
  data/                       Mock projects, certifications, events, site copy
  i18n/                       Routing, request config, navigation helpers
  lib/                        Fonts, Supabase clients, theme script, utils
  types/                      Domain types and locale metadata
messages/                     UI strings for the 10 locales
supabase/migrations/          Database schema, RLS policies, storage buckets
public/cv/                    Placeholder CV PDF
```

## Editing content

- **UI strings** live in `messages/{locale}.json`. Keep the same key shape as `messages/en.json`; `npm run typecheck` does not validate message parity, so diff the keys after edits.
- **Persona and site settings** live in `src/data/site.ts` (name, email, socials, booking URL, CV URL, hero and about copy in all 10 languages).
- **Projects** live in `src/data/projects.ts`. Each project has `en` and `ar` content and falls back through `en` for other locales.
- **Certifications and events** live in `src/data/certifications.ts` and `src/data/events.ts`.
- **Visual tokens** live in `src/app/globals.css`. Change the `:root` and `.dark` custom properties to retheme the site.

## Supabase

The schema is ready in `supabase/migrations/0001_init.sql`:

1. Create a project at [supabase.com](https://supabase.com).
2. Run the migration in the SQL editor, or with the Supabase CLI:
   ```bash
   supabase link --project-ref <ref>
   supabase db push
   ```
3. Create the single admin user under **Authentication → Users**.
4. Add the three Supabase values to `.env.local`.

The migration enables RLS on all public tables with public read policies and owner-only writes, and creates public storage buckets for project, certification, and CV assets. The site currently reads mock data; the client/server/admin helpers in `src/lib/supabase` are ready for the CMS wiring phase.

## Deployment

1. Push the repository to GitHub.
2. Import it in Vercel and set the environment variables above.
3. Deploy. The build is fully static for the public pages; only the contact route and OG image routes are dynamic.
4. After the first deploy, verify `/{locale}` for all 10 locales, `sitemap.xml`, and one project URL per locale.

## Status

- Phase 1–2 complete: design system, all pages, mock content, 10 locales, RTL, dark mode, contact endpoint, SEO, docs.
- Next: Supabase-backed reads with revalidation, the protected `/admin` CMS, the AI translation endpoint, and production keys for Resend/Turnstile.

## Notes

- The CV at `public/cv/youssef-ashraf-cv.pdf` is a placeholder. Replace it with the real document.
- Social links, booking URL, and the email address are placeholders in `src/data/site.ts`.
- CJK locales use system font fallbacks; add Noto Sans SC/JP subsets if you need a fully consistent typeface across those scripts.

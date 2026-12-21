# Onnesha

[![Live site](https://img.shields.io/badge/Live-onneshax.vercel.app-brightgreen?style=flat-square)](https://onneshax.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?style=flat-square&logo=tailwind-css)](https://tailwindcss.com)

Onnesha is a Bangla and English blog built with Next.js 16, React 19, Tailwind CSS, and Neon Postgres. It covers four topics: AI & Tech, Education, Islam, and Narsingdi.

- Live site: https://onneshax.vercel.app
- Repository: https://github.com/redoy49/Onnesha

## What it does

Onnesha runs a bilingual homepage hero, four category hubs (`/category/ai-tech`, `education`, `islam`, `narsingdi`), list and grid views, and phonetic Bangla/English search (`/?search=`). Articles include a table of contents, reading progress bar, bookmarks, reactions, and comments.

Editing works both in the full-page studio at `/dashboard/edit/[slug]` and inline on live articles (`/blog/[slug]`), built on Tiptap with a theme-aware floating selection toolbar, HTML source view, drag-and-drop cover uploads compressed client-side to 1200px WebP, and unsaved-change warnings.

At the bottom of each article, the author profile, reactions, and verified citations sit inside one card. The citations drawer uses a native `<details>` element so links stay collapsed for readers while remaining in the HTML for search engines.

AI drafting is gated behind an explicit topic or title, triggered either from `/dashboard` or manually through `.github/workflows/daily-blog.yml`. It researches with TinyFish, drafts with Google Gemini, runs a Bengali humanizer and critic pass, and saves drafts for review.

SEO and feeds are generated dynamically: `sitemap.xml` uses real article dates, `rss.xml` serves an RSS 2.0 feed, and `/opengraph-image` renders a `1200x630` share card. Pages include bilingual English/Bangla keywords, canonical URLs, and ISO 8601 UTC JSON-LD (`TechArticle` or `BlogPosting` plus `BreadcrumbList`).

Public navigation never exposes admin links. `/dashboard`, `/write`, and `/dashboard/edit/[slug]` are marked `noindex` and protected by `HttpOnly` signed session cookies checked against `ADMIN_SECRET`. Both reader comments and the `/contact` inquiry form include rate limiting, honeypot spam fields, and one-click deletion in the dashboard.

The site supports light and dark modes without a flash on load, pairing Roboto for English with self-hosted SolaimanLipi for Bangla.

## Running locally

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000.

Checks:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Environment variables

Add these to `.env.local` (and Vercel project settings in production):

```env
GEMINI_API_KEY=your_gemini_api_key
TINYFISH_API_KEY=your_tinyfish_api_key
ADMIN_SECRET=your_random_admin_secret
CRON_SECRET=your_random_cron_secret
DATABASE_URL=postgresql://user:password@host/db?sslmode=require
NEXT_PUBLIC_SITE_URL=https://onneshax.vercel.app

# Optional: enables Google Search Console verification meta tag
GOOGLE_SITE_VERIFICATION=your_google_verification_token
```

Keep every secret server-side (never prefix them with `NEXT_PUBLIC_`). `CRON_SECRET` is scoped strictly to cron routes and should match the GitHub Actions repository secret of the same name. If `DATABASE_URL` is not configured locally, articles, comments, and inquiries fall back to JSON files in `data/`.

## Project layout

```text
Onnesha/
├── .github/workflows/daily-blog.yml  # Manual workflow_dispatch trigger (title-gated)
├── app/
│   ├── layout.tsx                    # Fonts, theme guard, global metadata & JSON-LD
│   ├── page.tsx                      # Homepage (hero + feed)
│   ├── about/ contact/ privacy/      # Static editorial and AdSense-ready pages
│   ├── category/[slug]/              # Category hub pages
│   ├── blog/[slug]/                  # Article reader route
│   ├── dashboard/
│   │   ├── page.tsx                  # Posts, comments, inquiries, AI publisher
│   │   └── edit/[slug]/page.tsx      # Full-page article & cover studio (auth-gated)
│   ├── write/                        # Direct-URL admin login gate
│   ├── opengraph-image.tsx           # Dynamic 1200x630 OpenGraph card
│   ├── rss.xml/route.ts              # RSS 2.0 feed
│   ├── sitemap.ts & robots.ts        # Dynamic sitemap & crawler rules
│   └── api/                          # auth, articles, comments, inquiries, ai, cron
├── components/                       # UI components, editor, cover picker, custom icons
├── lib/
│   ├── auth.ts                       # Session signing and secret checks
│   ├── categories.ts                 # Category slugs and bilingual keywords
│   ├── image-utils.ts                # Client-side WebP compression
│   ├── ai/                           # Research, drafting, humanizer, critic, social copy
│   └── db/                           # Neon Postgres store with JSON fallback
└── public/                           # Logo, author portrait, static assets
```

## Future improvements

- Publish more articles across all four categories and add internal links between related posts. Neon Postgres currently holds 2 live posts (`AI & Tech`: 1, `Narsingdi`: 1, `Education`: 0, `Islam`: 0). Aim for 15 to 20+ posts first, then 10 to 15+ per category over time.
- Add `GOOGLE_SITE_VERIFICATION` in Vercel, verify ownership in Google Search Console, and submit `https://onneshax.vercel.app/sitemap.xml` and `https://onneshax.vercel.app/rss.xml`.
- Connect a custom `.com` or `.blog` domain instead of `onneshax.vercel.app` before applying for AdSense.
- Handle AI runs that exceed Vercel Hobby's 300-second timeout (deep research can take 10 to 12 minutes). Either split the job into resumable `Research -> Write -> Save` steps, or run the research and drafting inside GitHub Actions and send the finished draft back to the authenticated save API.

## License

MIT © [Redoy Al Hasan](https://github.com/redoy49)

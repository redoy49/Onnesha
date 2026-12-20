# Onnesha :: AI-Powered Autonomous Tech Editorial & Blogging Platform

[![Production Status](https://img.shields.io/badge/Production-Live%20on%20Vercel-brightgreen?style=flat-square)](https://onneshax.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-redoy49%2FOnnesha-blue?style=flat-square&logo=github)](https://github.com/redoy49/Onnesha)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?style=flat-square&logo=tailwind-css)](https://tailwindcss.com)

**Onnesha** is a modern Bangla & English editorial blog and AI-assisted publishing platform covering **AI & Tech**, **Education**, **Islam**, and **Narsingdi**. It combines **TinyFish Multi-Page Web Research**, **Google Gemini**, a deterministic **Bengali Humanizer**, and an **Adversarial Critic Agent** with full **Light/Dark Mode**, **Dynamic SEO**, **Neon Postgres** persistence, and server-side **Admin Session Auth**.

🌐 **Live Deployment**: [https://onneshax.vercel.app](https://onneshax.vercel.app)  
📦 **Repository**: [https://github.com/redoy49/Onnesha](https://github.com/redoy49/Onnesha)

---

## ⚡ Core Platform Capabilities

### 1. 🔍 TinyFish Multi-Page Deep Research Engine
- Queries Search **Page 0** and **Page 1** in parallel (`Promise.all`) using the high-speed TinyFish MCP JSON-RPC protocol.
- Indexes 16–25+ authoritative developer documentation pages, RFC specs, SWE-bench leaderboards, and GitHub repositories in under 1.5 seconds.
- Cross-verifies facts and architecture patterns before drafting begins.

### 2. 🇧🇩 100% Fluent Bengali Technical Publishing
- Generates comprehensive ~1,400+ word engineering guides strictly in fluent, natural Bengali.
- Standard English technical terms are naturally preserved in brackets (e.g., `সার্ভার অ্যাকশন (Server Actions)`, `কনটেক্সট উইন্ডো (Context Window)`).

### 3. 🛡️ Adversarial Critic Agent (Engineering Rigor Scoring)
- Audits code blueprints for strict type-safety, modern Next.js 15 App Router standards, and Zod runtime schema boundaries.
- Replaces deprecated API patterns and ensures anti-hallucination fact checking.
- Assigns an **Engineering Rigor Score** (e.g., `98% Rigor`) visible on article headers and the admin dashboard.

### 4. 📚 Smart Collapsible Citations Drawer
- Cleans inline raw citations from the article body.
- Replaces cluttering links with a sleek, interactive drawer:  
  `📚 ১৬টি তথ্যসূত্র দেখুন (View Sources) [▼]`
- Retains full Google Search indexing (E-E-A-T score) while delivering a 100% distraction-free reading experience.

### 5. 📋 1-Click Viral Social Post Package
- Automatically curates ready-to-publish social distribution packages:
  - **LinkedIn Post**: Hook, technical bullets, benchmark takeaway, and direct link.
  - **5-Tweet X (Twitter) Thread**: Hook -> Problem space -> Code blueprint -> Benchmarks -> CTA.
- 1-click copy action in both reader view and the dashboard.

### 6. ⏰ Title-Gated Publishing Workflow
- Automated daily runs are disabled in [`.github/workflows/daily-blog.yml`](./.github/workflows/daily-blog.yml) so publishing never starts without an explicit topic/title.
- Trigger posts manually via **GitHub Actions → Daily AI Blog Publisher → Run workflow** (with optional `title` input) or directly from **`/dashboard`**.
- `vercel.json` cron safely returns `200 OK (skipped: true)` whenever automation is paused or no `pendingTopic` is queued.

### 7. 🔒 Server-Side Security & Reader-First UI
- **Hidden Admin Entry**: Unauthenticated visitors never see `Admin` or `Admin Sign In` buttons in the public header or footer. Admins access **`/dashboard`** or **`/write`** directly via URL.
- **HttpOnly Session Auth**: Admin login goes through `POST /api/auth/session` with `HttpOnly`, `SameSite=Lax`, `Secure` (production) signed cookies verified server-side against `ADMIN_SECRET` (`CRON_SECRET` is strictly scoped to cron routes).
- **Dynamic SEO & Engagement**: Dynamic `/sitemap.xml` (`force-dynamic`), dedicated `/category/[slug]` SEO pages, Bengali/English phonetic search, auto **Table of Contents**, **WhatsApp / Facebook / X / LinkedIn** sharing, reader **Comments**, `/privacy`, and `/contact` pages.
- **Light & Dark Mode + Typography**: FOUC-free system-aware Light/Dark mode toggle with adaptive pastel cards, paired with **Roboto** (English) + **SolaimanLipi** (Bengali).

---

## 🎨 Design System & 60-30-10 Color Architecture

- **60% Primary Tone**: Clean, bright content canvas (`bg-slate-50` / `#F8FAFC`).
- **30% Secondary Neutral**: Rich typography & card borders (`text-slate-800` / `#1E293B` and slate dividers).
- **10% Accent High-Voltage Pop**: Electric Lime signature buttons and active elements (`rgb(209, 254, 23)` / `#D1FE17`).
- **Centralized Palette Config**: [`lib/theme/config.ts`](./lib/theme/config.ts).

---

## 🚀 Running Locally

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment variables
cp .env.example .env.local

# 3. Start local development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Quality & Verification Checks
```bash
# Lint
pnpm lint

# Typecheck
pnpm typecheck

# Production build
pnpm build
```

---

## 🔐 Environment Configuration

Create a `.env.local` file with the following variables:

```env
# 1. Google Gemini API (Required for live AI generation)
GEMINI_API_KEY=your_gemini_api_key

# 2. TinyFish API (Required for multi-page web research)
TINYFISH_API_KEY=your_tinyfish_api_key

# 3. Admin & Cron Security Secret (server-only; never commit real values)
ADMIN_SECRET=your_random_secure_admin_secret
CRON_SECRET=your_random_secure_cron_secret

# 4. Neon Postgres Database (articles, automation_config, automation_logs, comments)
DATABASE_URL=postgresql://user:password@host/db?sslmode=require

# 5. Canonical Site URL (no trailing slash)
NEXT_PUBLIC_SITE_URL=https://onneshax.vercel.app

# 6. Optional: Google Search Console verification token
GOOGLE_SITE_VERIFICATION=your_google_verification_token
```

> **Note**: Keep `ADMIN_SECRET`, `CRON_SECRET`, `GEMINI_API_KEY`, `TINYFISH_API_KEY`, and `DATABASE_URL` strictly server-side (never prefix them with `NEXT_PUBLIC_`). On Vercel, keep `CRON_SECRET` identical to your GitHub **Repository secret** `CRON_SECRET`.

---

## 📁 Project Architecture

```
Onnesha/
├── .github/workflows/
│   └── daily-blog.yml          # Manual workflow_dispatch trigger (title-gated, 300s timeout)
├── app/
│   ├── layout.tsx              # Root layout, Roboto + SolaimanLipi fonts, FOUC guard, SEO JSON-LD
│   ├── page.tsx                # Homepage (Hero, Category Filters, Streaming Feed)
│   ├── sitemap.ts              # Dynamic sitemap.xml (Neon DB backed)
│   ├── robots.ts               # Robots rules & sitemap pointer
│   ├── category/[slug]/        # Dedicated SEO pages (ai-tech, education, islam, narsingdi)
│   ├── blog/[slug]/            # Article reader page (TOC, share, comments, JSON-LD)
│   ├── privacy/ & contact/     # AdSense-ready Privacy Policy & Sponsorship Contact pages
│   ├── dashboard/ & write/     # Direct-URL Admin Dashboard & Writer (noindex, auth-gated)
│   └── api/
│       ├── auth/session/       # HttpOnly signed admin session login/logout endpoint
│       ├── articles/           # Authenticated CRUD & publish endpoints
│       ├── comments/           # Reader comments API (Neon Postgres + JSON fallback)
│       ├── admin/config/       # Authenticated admin API key status endpoint
│       └── cron/               # Title-gated publish & validated schedule config APIs
├── components/
│   ├── article-reader.tsx      # Reader with TOC, citations drawer, share & comments
│   ├── header.tsx              # Clean reader navbar (Search, Theme Toggle; Admin hidden)
│   ├── footer.tsx              # Editorial footer (Home, About, Contact, Privacy)
│   └── toast.tsx               # Reactive toast notifications
├── lib/
│   ├── auth.ts                 # Server-side session signing & secret verification
│   ├── categories.ts           # Category metadata & SEO mapping
│   ├── ai/                     # Researcher, automation agent, critic, humanizer & config store
│   └── db/articles-store.ts    # Neon Cloud Postgres & JSON fallback store
└── data/                       # Local development JSON fallback files
```

---

## 🚀 Future Improvements

### 1. Content Growth & Internal Linking
- Expand published articles across all four categories (**AI & Tech**, **Education**, **Islam**, **Narsingdi**) — currently only 2 articles are live in Neon Postgres (`AI & Tech`: 1, `Narsingdi`: 1, `Education`: 0, `Islam`: 0). Target **15–20+ quality articles** initially (and **10–15+ per category** over time) for stronger Google rankings and AdSense approval.
- Add contextual **internal links** between related articles within each category to strengthen topical authority and reader session depth.

### 2. Google Search Console Setup
- Set `GOOGLE_SITE_VERIFICATION` in Vercel Environment Variables (the `<meta name="google-site-verification">` hook is already wired in `app/layout.tsx`).
- Verify ownership in **Google Search Console** and submit both:
  - `https://onneshax.vercel.app/sitemap.xml`
  - `https://onneshax.vercel.app/rss.xml`

### 3. Custom Domain
- Connect a custom domain (e.g., `.com` / `.blog`) to replace the default `onneshax.vercel.app` subdomain for stronger brand trust, SEO consistency, and smoother AdSense approval.

### 4. Long-Running AI Pipeline (> 5 Minutes on Vercel Hobby)
Vercel's **Hobby** plan enforces a strict **`300s` (5-minute)** maximum duration per serverless function, while deep multi-page AI research runs can occasionally take **10–12 minutes**. Two free-tier options to eliminate timeout risk without changing the research depth:

1. **Step-by-Step Pipeline (Recommended)**: Split the publishing flow into smaller, resumable stages (**Research → Write → Save**), keeping every individual request well under 5 minutes.
2. **GitHub Actions Runner Execution**: Run heavy research and drafting directly inside a GitHub Actions job (which allows much longer execution times on the free tier), then send the finished article payload to Onnesha's authenticated save API.

*(Alternatively, upgrading to Vercel Pro supports `maxDuration = 800`, with an extended `1800s` beta.)*

---

## 📄 License

MIT © [Redoy Al Hasan](https://github.com/redoy49)

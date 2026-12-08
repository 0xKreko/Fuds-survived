# FUDS SURVIVED 🪳

A viral, mobile-first Crypto Twitter (CT) web tool where anyone enters their X handle and gets a screenshot-ready **2026 Bear Market Survivor Dossier** — complete with a mechanical split-flap FUD counter, FUD log evidence tags, top FUD waves weathered, a hideable/swappable **Exhibit A** rage post, **Roast vs Flex** mode, hidden easter-egg badges, **1v1 Trench Showdowns**, and crisp `1080×1350` Feed / `1080×1920` Story PNG exports + dynamic OG unfurls.

---

## Quick Start (One Command)

Works out of the box in **Demo Mode** with zero API keys (clearly labeled `EXAMPLE DATA`).

```bash
cd fuds-survived
npm install && npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables (Live X + Gemini Mode)

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Required? | Purpose |
| --- | --- | --- |
| `X_BEARER_TOKEN` | Optional (Live mode) | X API v2 Bearer Token (Basic tier or higher) to fetch public 2026 bear-market tweets. Without it, the app runs in Demo Mode with clearly labeled `EXAMPLE DATA`. |
| `GEMINI_API_KEY` | Optional | Google Gemini 2.0 Flash key for LLM post classification. Falls back to our deterministic CT-lexicon classifier when omitted. |
| `NEXT_PUBLIC_SITE_URL` | Recommended in prod | Canonical domain (e.g. `https://fudssurvived.xyz`) used for OG images and Share-to-X links. |
| `MAX_POSTS_PER_USER` | Optional (default `200`) | Caps X API timeline reads per handle to protect API budget. |
| `CACHE_TTL_HOURS` | Optional (default `24`) | Per-handle dossier cache TTL in hours. |

---

## Scripts

```bash
npm run dev        # Start local dev server
npm run build      # Production build
npm run start      # Run production server
npm run lint       # ESLint check
npm run typecheck  # TypeScript check
npm test           # Vitest unit tests (scoring, classifier, safety filter, share intents)
npm run test:e2e   # Playwright E2E + PNG export verification
```

---

## Deploy to Vercel

1. Push `fuds-survived/` to a GitHub repository.
2. Import the repo in [Vercel](https://vercel.com/new) (if pushing the parent folder, set **Root Directory** to `fuds-survived`).
3. Add `NEXT_PUBLIC_SITE_URL` (your custom domain), `X_BEARER_TOKEN`, and optionally `GEMINI_API_KEY` in Vercel Project Settings → Environment Variables.
4. Click **Deploy**. All API routes, Satori PNG card generators (`/api/card/...`), and dynamic OG images (`/api/og/...`) run natively on Vercel Node.js Functions.

---

## Key Routes

- `/` — Landing page, live Fear & Greed ticker, handle lookup, demo quick picks
- `/u/[handle]` — 3-beat screen-recordable reveal + full interactive Dossier card
- `/vs/[userA]/[userB]` — Head-to-Head 1v1 Trench Showdown
- `/leaderboard` — Trench Survivors Leaderboard & badge rarity tiers
- `/api/card/[handle]?format=feed|story&mode=flex|roast&hideRage=0|1&rageIdx=0` — Crisp PNG card generator
- `/api/og/[handle]` — Dynamic `1200×630` OpenGraph image for X unfurls
- `/api/card/vs/[userA]/[userB]` & `/api/og/vs/[userA]/[userB]` — Versus PNG & OG images

---

## Project Docs

- [`PLAN.md`](./PLAN.md) — Architecture & milestone checklist
- [`DECISIONS.md`](./DECISIONS.md) — Architectural & product decisions
- [`GROWTH.md`](./GROWTH.md) — Viral mechanics & CT distribution strategy
- [`LAUNCH.md`](./LAUNCH.md) — @0xKreko launch thread, share templates, and 48h playbook
- [`REVIEW.md`](./REVIEW.md) — Self-review rubric, Lighthouse scores, and visual audit
- [`CHANGELOG.md`](./CHANGELOG.md) — Iteration log

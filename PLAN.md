# PLAN.md — FUDS SURVIVED

## Vision
Build **FUDS SURVIVED**, a viral, screenshot-ready Crypto Twitter (CT) bear-market survival dossier and head-to-head showdown tool built for [@0xKreko](https://x.com/0xKreko) and the 2026 bear-market trenches.

**Aesthetic:** Industrial Trench Forensics — raw concrete cell wall, chalk tally marks, mechanical split-flap counter, hazard-yellow caution tape, stamped evidence tags, and classified red "Exhibit A" rage post slips. Zero Spotify/X Wrapped gradient clone vibes.

---

## Milestones

### Iteration 1 — Architecture, Core FUD Engine & Unit Tests (Current)
- [x] Scaffold Next.js App Router + TypeScript + Tailwind project in `fuds-survived/`
- [ ] Curate `src/data/fud-events.json` (18 dated 2026 bear-market FUD waves across 6 categories)
- [ ] Build Fear & Greed Index client (`src/lib/fng.ts`) with live `alternative.me` fetch, caching, and offline fallback
- [ ] Build X API v2 client (`src/lib/x-api.ts`) with rate-limit guards, post cap (`MAX_POSTS_PER_USER`), and honest edge-case handling
- [ ] Build Post Classifier (`src/lib/classifier.ts`) supporting Gemini API + deterministic heuristic fallback + strict slur/harassment safety filter
- [ ] Build Survivor Score & Dossier Engine (`src/lib/scoring.ts`): 0–100 score, FUD log, top 3 FUDs, ranked safe rage posts, hidden easter-egg badges, rarity %, Roast/Flex verdicts
- [ ] Build Demo Mode & Seeded Profiles (`src/lib/demo-data.ts`) including `@0xKreko`, `@trench_intern`, `@ct_tourist`, `@ghosted_degen`, and edge-case profiles (`@zero_posts`, `@brand_new_anon`, `@non_english_ct`)
- [ ] Build 24h file/memory cache & leaderboard store (`src/lib/cache.ts`)
- [ ] Write comprehensive Vitest unit tests (`src/lib/__tests__/scoring.test.ts`, `classifier.test.ts`)

### Iteration 2 — Server-Side PNG Cards, Dynamic OG Images & API Routes
- [ ] Bundle local fonts (`Anton`, `JetBrains Mono`, `Space Grotesk`) for Satori / `next/og`
- [ ] Build `GET /api/dossier/[handle]` (cached real/demo dossier) and `GET /api/leaderboard`
- [ ] Build `GET /api/card/[handle]` (`1080x1350` feed & `1080x1920` story PNGs with Roast/Flex + Rage Post hide/swap params)
- [ ] Build `GET /api/og/[handle]` (`1200x630` dynamic OG image for X unfurls)
- [ ] Build `GET /api/card/vs/[userA]/[userB]` and `GET /api/og/vs/[userA]/[userB]` for Head-to-Head Trench Showdown

### Iteration 3 — Mobile-First UI, Screen-Recordable Reveal, Versus & Leaderboard
- [ ] Concrete cell wall design system + mechanical split-flap counter + chalk tally marks + evidence tags + ink stamps
- [ ] Landing page (`/`): handle input, live F&G fear ticker, instant demo pills, quick VS launcher, mini live card preview
- [ ] Interactive Dossier page (`/u/[handle]`): 3-beat screen-recordable unsealing reveal (skippable), Roast vs Flex toggle, Exhibit A rage post swapper/redactor, Feed & Story PNG export, one-click Share to X (5 tone variants), Tag-a-Mutual VS launcher, and 2026 F&G Survival Timeline
- [ ] Head-to-Head Showdown (`/vs/[userA]/[userB]`): side-by-side stat bars, winner verdict stamp, VS PNG export, callout tweet intent
- [ ] Trench Leaderboard (`/leaderboard`): rarity distribution, sortable top survivors, instant VS challenge buttons

### Iteration 4 — Verification, Visual Polish, Lighthouse & Launch Kit
- [ ] Run `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`
- [ ] Run Playwright E2E tests in demo mode (handle entry, reveal, card interaction, rage post hide/swap, Roast/Flex toggle, PNG download, share link, VS mode)
- [ ] Capture mobile (390px) and desktop (1280px) screenshots of all key screens and PNG cards; inspect every screenshot visually
- [ ] Run mobile Lighthouse audit (targets: Perf ≥ 85, A11y ≥ 95, Best Practices ≥ 95)
- [ ] Harsh CT critic & senior designer self-review in `REVIEW.md` (iterate until every rubric item ≥ 8/10)
- [ ] Generate crisp PNG launch assets in `/launch-assets` and write `LAUNCH.md` + `README.md`

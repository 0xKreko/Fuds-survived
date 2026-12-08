# CHANGELOG.md

## Iteration 1 — Project Scaffold, Core Engine, UI, PNG/OG Renderer & E2E
- Scaffolded Next.js App Router + TypeScript + Tailwind CSS project in `fuds-survived/`.
- Added curated 2026 bear-market FUD waves (`src/data/fud-events.json`), Fear & Greed client (`src/lib/fng.ts`), X API v2 client (`src/lib/x-api.ts`), hybrid Gemini + deterministic classifier with safety filter (`src/lib/classifier.ts`), 0–100 Survivor Score engine (`src/lib/scoring.ts`), 24h cache (`src/lib/cache.ts`), and demo profiles (`src/lib/demo-data.ts`).
- Built concrete-cell brutalist UI: Landing (`/`), 3-beat Reveal + Dossier (`/u/[handle]`), Head-to-Head 1v1 (`/vs/[userA]/[userB]`), and Trench Leaderboard (`/leaderboard`).
- Built server-side `next/og` PNG card (`1080×1350` feed, `1080×1920` story, `1v1` VS) and dynamic OG (`1200×630`) routes using local `@fontsource` fonts.
- Authored `PLAN.md`, `DECISIONS.md`, `GROWTH.md`, `LAUNCH.md`, `README.md`, `.env.example`, Vitest unit tests, and Playwright E2E suite.

## Iteration 2 — Visual Polish, Glyph Fixes, Lighthouse 100/100/100 & Launch Assets
- Visually inspected all desktop (1280px), mobile (390px), and PNG card renders.
- Fixed Satori missing-glyph fallbacks (`[?]`) in `src/lib/card-renderer.tsx` by replacing non-Latin symbols (`■`, `↻`, `→`) with crisp geometric dots and forensic monospace labels (`LIKES / REPLIES / RTS`, `->`).
- Equalized fighter card heights in the 1v1 Trench Showdown PNG (`alignItems: 'stretch'`).
- Tuned demo profiles in `src/lib/demo-data.ts` so `@trench_intern` and `@ct_tourist` naturally score in their exact labeled tiers (`Trench Veteran` and `Bull Market Tourist`).
- Regenerated all 6 high-resolution PNG launch assets in `/launch-assets`.
- Verified **Lighthouse Mobile: 100 Performance / 100 Accessibility / 100 Best Practices** alongside passing `typecheck`, `lint`, `vitest` (10/10), `next build`, and Playwright E2E.
- Completed `REVIEW.md` with all rubric items ≥ 9/10.

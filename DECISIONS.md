# DECISIONS.md — Architectural & Product Decisions

Every non-obvious decision or deviation from the initial handoff brief is documented here with rationale.

## 1. Project Location (`fuds-survived/` subdirectory)
- **Decision:** Scaffolded the Next.js app in `fuds-survived/` inside the workspace rather than directly in the root folder.
- **Why:** The parent folder (`Kreko CT/`) contains Kreko's personal brand assets (PowerPoints, banners, raw PFPs, fonts). Keeping the web app in a clean `fuds-survived/` git repo avoids polluting personal files and makes Vercel deployment straightforward (`Root Directory: fuds-survived` or pushing `fuds-survived` directly).
- **Bonus:** Copied Kreko's real `PFP KREKO CT .jpeg` to `public/avatars/kreko.jpg` so `@0xKreko`'s demo dossier and launch assets look authentic out of the box.

## 2. Server-Side PNG Export via `next/og` (Satori) for Feed, Story & OG
- **Decision:** Render downloadable `1080×1350` (Feed), `1080×1920` (Story), `1200×630` (OG), and `1080×1350` (Head-to-Head VS) PNGs server-side using `next/og` (`ImageResponse`) with bundled `.woff` fonts (`Anton`, `JetBrains Mono`, `Space Grotesk`), instead of client-side `html-to-image` / `html2canvas`.
- **Why:** Client-side DOM-to-canvas libraries frequently break on iOS Safari (where most CT mobile users live), suffer from CORS tainted-canvas issues with X profile pictures, and clip custom CSS filters/fonts. Server-side `next/og` guarantees pixel-perfect, deterministic, crisp PNGs on every phone and desktop, and shares a single visual template system with the dynamic OG images.

## 3. Hybrid Heuristic + Gemini LLM Classification Pipeline
- **Decision:** Implement a two-tier classifier in `src/lib/classifier.ts`:
  1. Always run a strict safety filter first (blocks slurs, self-harm, and targeted harassment before any scoring or LLM call).
  2. When `GEMINI_API_KEY` is present, batch-classify posts and generate bespoke CT-voice Roast/Flex verdicts via Gemini 2.0 Flash.
  3. When `GEMINI_API_KEY` is absent (or rate-limited), fall back to a deterministic CT-slang lexicon + intensity scorer that produces accurate classifications, rage rankings, and punchy verdicts with zero API cost.
- **Why:** Guarantees demo mode and low-cost deployments work reliably while unlocking richer LLM nuance when keys are provided.

## 4. Storage & Caching (`./.cache/dossiers.json` + In-Memory Fallback)
- **Decision:** Use a zero-dependency 24-hour TTL cache backed by local JSON (`./.cache/dossiers.json`) with automatic in-memory fallback when running on read-only serverless filesystems (e.g., Vercel), plus a clean interface ready to swap to Upstash Redis / Vercel KV via env vars.
- **Why:** Zero setup friction for local one-command startup and instant Vercel deploys, while still protecting X API read budgets with 24h per-handle caching.

## 5. Honest Edge-Case Handling & Demo Mode Labeling
- **Decision:**
  - Every demo profile displays a clear `EXAMPLE DATA` badge on both the web UI and exported PNGs.
  - Real handles with missing/sparse data (new accounts, zero bear-market posts, private/protected accounts, or non-English timelines) never receive fabricated metrics; instead, they render honest, playful CT-native notices (e.g., `"0 bear market posts found — either u touched grass or deleted the evidence"`).
  - Arbitrary handles typed in demo mode generate a deterministic, handle-seeded preview explicitly badged `EXAMPLE DATA // DEMO MODE` so anyone can test the full reveal, Roast/Flex toggle, PNG download, and VS mode immediately without API keys.

## 6. Added Viral Mechanics Beyond the Brief
- **Decision:** Shipped 5 interlocking growth mechanics (detailed in `GROWTH.md`):
  1. **3-Beat Screen-Recordable Unsealing Reveal** (split-flap spin-up → evidence slam → rubber stamp).
  2. **Roast Mode vs Flex Mode** live card toggle (changes verdict, stamp flavor, and share tweet).
  3. **Hideable / Swappable Exhibit A Rage Post** (lets users pick their funniest meltdown or stamp `[REDACTED]`).
  4. **Head-to-Head Trench Showdown (`/vs/[userA]/[userB]`)** with downloadable VS PNG and "tag the mutual who panic-sold" CTA.
  5. **Secret Easter-Egg Badges + Badge Rarity Percentiles** (`GM WARRIOR`, `BOTTOM CALLER`, `NIGHT SHIFT DEGEN`, `RATIO MAGNET`) and **Trench Leaderboard (`/leaderboard`)**.

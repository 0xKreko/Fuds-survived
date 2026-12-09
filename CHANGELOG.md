# CHANGELOG.md

## V2 Pivot — "HOW TOUGH ARE U ON BEAR MARKET" (Multi-Agent Orchestrated Rebuild)
- **Product Concept Pivot:** Rebuilt around instant 3-second CT clarity — measures 2026 bear-market activity across 4 transparent pillars (`Bear Consistency`, `Red-Day Grit`, `Conviction Streak`, `Builder Signal`) and projects a **Bull Market Payoff Multiplier (`0.4x–50.0x`)**, `$10K` bag forecast, and **Exit Tier** if the user stays consistent.
- **5-Second Bear Grit Calibrator (`src/components/BearCalibrator.tsx`):** Eliminates fake-data confusion when `X_BEARER_TOKEN` isn't set; visitors dial in their real 2026 bear habits (or pick 1-tap presets) and lock them into shareable `?w=&r=&s=&b=` URLs, PNGs, OG unfurls, and 1v1 showdowns.
- **Bespoke Non-AI-Slop Art Pipeline (`public/art/`):** Generated 5 cohesive obsidian/molten-gold/crimson risograph editorial artworks via 5 parallel `image-generator` subagents (`hero-bear-bull.jpg`, `tier-titan.jpg`, `tier-warlord.jpg`, `tier-survivor.jpg`, `tier-tourist.jpg`), optimized for mobile loading (57–175KB).
- **Motion Graphics & Video Export:**
  - `BearStormCanvas.tsx`: Ambient candlestick-to-gold ember HTML5 canvas (capped at 30fps for smooth mobile performance).
  - `ForgeReveal.tsx`: Cinematic 3-phase Bear Pressure → Toughness Index → Bull Payoff Ignition reveal.
  - `ToughnessCard.tsx`: 3D interactive holographic foil tilt collector card.
  - `BullCompoundingChart.tsx`: Interactive `Stay Consistent` vs `Fold Today` compounding simulator.
  - `MotionVideoExporter.tsx`: Native browser 4-second `.webm` motion-card video generator ready to upload to X.
- **Server-Side PNG & OG Upgrade (`src/lib/card-renderer.tsx`):** Embeds bespoke generated tier artwork directly inside `1080×1350` Feed, `1080×1920` Story, `1200×630` OG, and `1v1` Showdown PNGs.
- **Verification:** `typecheck`, `lint`, `vitest` (19/19), `next build`, and Playwright E2E all pass; visually inspected desktop, mobile (390px), and PNG/OG outputs.

## V1 — Initial "FUDS SURVIVED" Build
- Built initial concrete-cell FUD counter dossier, scoring engine, Satori PNG renderer, Playwright E2E, Lighthouse 100/100/100, and deployed to GitHub + Vercel.

# V2 Pivot Decisions — HOW TOUGH ARE U ON BEAR MARKET

> **Core Pivot:** Transitioned from the cluttered v1 "FUDS SURVIVED" tracker to **"HOW TOUGH ARE U ON BEAR MARKET"** (Bear Activity → Bull Payoff) after real user feedback on `fuds-survived.vercel.app`.

## Key Architectural & UX Decisions

### 1. 3-Second Instant Clarity & Bull Payoff Multiplier (`0.4x–50.0x`)
- **The Shift:** V1 focused purely on past trauma ("fuds survived count"). V2 measures 2026 bear-market CT consistency & red-day grit, and directly converts it into a **Projected Bull Market Multiplier** (`0.4x–50.0x`) and an **Exit Forecast** ("Retire the Bloodline", "Life-Changing Bag", etc. if you stay consistent when the bull returns).
- **Compounding Curve:** Features a 6-phase bear-to-bull trajectory chart comparing *Fold Today* vs *Stay Consistent*.

### 2. Honest Data UX & Bear Grit Self-Calibrator (`?w=&r=&s=&b=`)
- **The Problem:** When `X_BEARER_TOKEN` isn't configured or visitor accounts have sparse/non-English timelines, API lookups can feel empty or confusing.
- **The Solution:** Added a seamless 5-second **Bear Grit Self-Calibrator** (`?w=&r=&s=&b=`). Visitors immediately own real personalized numbers, interactive sliders, shareable URLs, and generated PNG/video cards without friction.

### 3. Anti-AI-Slop Art Direction
- **Visuals:** Replaced generic dark SaaS UI cards with bespoke generated obsidian / molten-gold / crimson risograph artwork (`public/art/`), 60fps HTML5 Bear-to-Bull particle canvas, 3D holographic foil tilt card, cinematic Forge Reveal, and native browser `.webm` Motion Card video exporter optimized for X.

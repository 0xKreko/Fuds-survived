import { FngPoint } from '@/types/dossier';

const FNG_API_URL = 'https://api.alternative.me/fng/?limit=365';
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

let cachedFng: { fetchedAt: number; data: FngPoint[] } | null = null;

/**
 * Deterministic 2026 bear-market F&G fallback curve aligned with our curated FUD waves.
 * Used when offline or if alternative.me is temporarily unavailable.
 */
export function buildFallbackFngHistory(): FngPoint[] {
  const start = new Date('2026-01-01T00:00:00Z');
  const end = new Date('2026-12-08T00:00:00Z');
  const points: FngPoint[] = [];

  // Key bear-market troughs (month-day -> low value)
  const troughs: Array<{ dayOfYear: number; dip: number; width: number }> = [
    { dayOfYear: 18, dip: 22, width: 7 },   // Jan ETF bleed
    { dayOfYear: 41, dip: 25, width: 9 },   // Feb NFT funeral
    { dayOfYear: 58, dip: 28, width: 6 },   // Feb/Mar CEX scare
    { dayOfYear: 76, dip: 18, width: 8 },   // Mar launchpad rug
    { dayOfYear: 100, dip: 22, width: 8 },  // Apr SEC wave
    { dayOfYear: 127, dip: 30, width: 7 },  // May stablecoin depeg
    { dayOfYear: 165, dip: 24, width: 11 }, // Jun summer desert
    { dayOfYear: 194, dip: 26, width: 7 },  // Jul bridge exploit
    { dayOfYear: 219, dip: 34, width: 6 },  // Aug Black Monday (lowest ~8)
    { dayOfYear: 252, dip: 22, width: 8 },  // Sep NFT marketplace sunset
    { dayOfYear: 284, dip: 29, width: 7 },  // Oct CEX audit FUD
    { dayOfYear: 316, dip: 24, width: 9 },  // Nov tax crackdown
    { dayOfYear: 336, dip: 25, width: 8 },  // Dec tax-loss capitulation
  ];

  let dayIdx = 0;
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    dayIdx++;
    // Baseline bear market hovers around 34-46 with small wave
    let val = 41 + Math.sin(dayIdx * 0.17) * 6 + Math.cos(dayIdx * 0.07) * 4;
    for (const t of troughs) {
      const dist = Math.abs(dayIdx - t.dayOfYear);
      if (dist < t.width * 2) {
        val -= t.dip * Math.exp(-(dist * dist) / (2 * (t.width * 0.55) * (t.width * 0.55)));
      }
    }
    const clamped = Math.max(8, Math.min(72, Math.round(val)));
    const classification =
      clamped <= 20
        ? 'Extreme Fear'
        : clamped < 40
          ? 'Fear'
          : clamped <= 55
            ? 'Neutral'
            : 'Greed';
    points.push({
      date: d.toISOString().slice(0, 10),
      value: clamped,
      classification,
    });
  }
  return points;
}

export async function getFngHistory(): Promise<{ points: FngPoint[]; source: 'live' | 'fallback' }> {
  if (cachedFng && Date.now() - cachedFng.fetchedAt < SIX_HOURS_MS) {
    return { points: cachedFng.data, source: 'live' };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(FNG_API_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      next: { revalidate: 21600 },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`F&G HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      data?: Array<{ value: string; value_classification: string; timestamp: string }>;
    };
    if (!json.data || json.data.length < 30) {
      throw new Error('F&G payload too small');
    }

    const points: FngPoint[] = json.data
      .map((item) => {
        const ts = Number(item.timestamp) * 1000;
        const date = new Date(ts).toISOString().slice(0, 10);
        return {
          date,
          value: Math.max(0, Math.min(100, Number(item.value) || 25)),
          classification: item.value_classification || 'Fear',
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));

    cachedFng = { fetchedAt: Date.now(), data: points };
    return { points, source: 'live' };
  } catch {
    return { points: buildFallbackFngHistory(), source: 'fallback' };
  }
}

export function getFngMap(points: FngPoint[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const p of points) {
    map.set(p.date, p.value);
  }
  return map;
}

export function lookupFngForDate(dateStr: string, fngMap: Map<string, number>): number {
  const exact = fngMap.get(dateStr);
  if (exact !== undefined) return exact;

  // Find nearest date within 7 days
  const target = new Date(`${dateStr}T00:00:00Z`).getTime();
  for (let delta = 1; delta <= 7; delta++) {
    const prev = new Date(target - delta * 86400000).toISOString().slice(0, 10);
    if (fngMap.has(prev)) return fngMap.get(prev)!;
    const next = new Date(target + delta * 86400000).toISOString().slice(0, 10);
    if (fngMap.has(next)) return fngMap.get(next)!;
  }
  return 28; // conservative bear default
}

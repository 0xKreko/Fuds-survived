import { ClassifiedPost, FngPoint } from '@/types/dossier';
import {
  BearReceipt,
  BullPhasePoint,
  BullProjection,
  CalibrationInput,
  DataSourceMode,
  TierArtPath,
  TierId,
  ToughnessBadge,
  ToughnessPillars,
  ToughnessReport,
  VersusReport,
} from '@/types/toughness';
import { isPostSafeToFeature } from './classifier';
import { getFngMap, lookupFngForDate } from './fng';

export const BEAR_PHASES = [
  'NOW (BEAR)',
  'Q1 ACCUM',
  'Q2 ROTATION',
  'Q3 BREAKOUT',
  'Q4 MANIA',
  'BULL PEAK',
] as const;

export const PILLAR_MAX = {
  consistency: 30,
  redDayGrit: 25,
  streak: 25,
  builderSignal: 20,
} as const;

interface TierMeta {
  tierId: TierId;
  tierName: string;
  tierRank: string;
  artPath: TierArtPath;
  exitTier: string;
}

interface MultiplierBand {
  minScore: number;
  maxScore: number;
  minMult: number;
  maxMult: number;
  exponent: number;
}

const MULTIPLIER_BANDS: MultiplierBand[] = [
  { minScore: 0, maxScore: 19, minMult: 0.4, maxMult: 0.9, exponent: 1.8 },
  { minScore: 20, maxScore: 39, minMult: 1.1, maxMult: 3.2, exponent: 1.3 },
  { minScore: 40, maxScore: 59, minMult: 3.5, maxMult: 8.5, exponent: 1.3 },
  { minScore: 60, maxScore: 79, minMult: 9.0, maxMult: 21.0, exponent: 1.3 },
  { minScore: 80, maxScore: 94, minMult: 22.0, maxMult: 38.0, exponent: 1.2 },
  { minScore: 95, maxScore: 100, minMult: 39.0, maxMult: 50.0, exponent: 1.0 },
];

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
}

function sanitizeHandleLocal(raw: string): string {
  const clean = raw
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9_]/g, '')
    .slice(0, 20);
  return clean || 'anon';
}

export function normalizeCalibration(cal: CalibrationInput): CalibrationInput {
  return {
    activeWeeks: clampInt(cal.activeWeeks, 0, 52),
    redDayGrit: clampInt(cal.redDayGrit, 0, 100),
    longestStreakDays: clampInt(cal.longestStreakDays, 0, 90),
    builderSignal: clampInt(cal.builderSignal, 0, 100),
  };
}

export function getTierMeta(score: number): TierMeta {
  const s = clampInt(score, 0, 100);
  if (s >= 88) {
    return {
      tierId: 'iron_titan',
      tierName: 'IRON TITAN',
      tierRank: 'TOP 2.8% OF CT',
      artPath: '/art/tier-titan.jpg',
      exitTier: 'RETIRE THE BLOODLINE',
    };
  }
  if (s >= 70) {
    return {
      tierId: 'bear_warlord',
      tierName: 'BEAR WARLORD',
      tierRank: 'TOP 11.4% OF CT',
      artPath: '/art/tier-warlord.jpg',
      exitTier: 'LIFE-CHANGING BAG',
    };
  }
  if (s >= 48) {
    return {
      tierId: 'trench_survivor',
      tierName: 'TRENCH SURVIVOR',
      tierRank: 'TOP 31.0% OF CT',
      artPath: '/art/tier-survivor.jpg',
      exitTier: 'NO MORE 9-TO-5',
    };
  }
  if (s >= 25) {
    return {
      tierId: 'part_time_copium',
      tierName: 'PART-TIME COPIUM',
      tierRank: 'BOTTOM 42% OF CT',
      artPath: '/art/tier-tourist.jpg',
      exitTier: 'USED HONDA CIVIC',
    };
  }
  return {
    tierId: 'paper_tourist',
    tierName: 'PAPER-HAND TOURIST',
    tierRank: 'EXIT LIQUIDITY',
    artPath: '/art/tier-tourist.jpg',
    exitTier: 'EXIT LIQUIDITY',
  };
}

function format10kLabel(projectedFrom10k: number): string {
  if (projectedFrom10k >= 1_000_000) {
    return `$${(projectedFrom10k / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  }
  if (projectedFrom10k >= 10_000) {
    return `$${Math.round(projectedFrom10k / 1_000)}K`;
  }
  return `$${(projectedFrom10k / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
}

/**
 * Translates Bear Toughness Index (0-100) into a smooth non-linear bull-market
 * compounding multiplier and 6-phase stayConsistent vs foldToday trajectory.
 */
export function computeBullProjection(score: number): BullProjection {
  const s = clampInt(score, 0, 100);
  const band =
    MULTIPLIER_BANDS.find((b) => s >= b.minScore && s <= b.maxScore) ??
    MULTIPLIER_BANDS[0];

  const span = Math.max(1, band.maxScore - band.minScore);
  const t = Math.max(0, Math.min(1, (s - band.minScore) / span));
  const rawMult =
    band.minMult + (band.maxMult - band.minMult) * Math.pow(t, band.exponent);
  const multiplier = roundOne(rawMult);
  const multiplierLabel = `${multiplier.toFixed(1)}x`;
  const projectedFrom10k = Math.round(10_000 * multiplier);
  const projectedFrom10kLabel = format10kLabel(projectedFrom10k);
  const { exitTier } = getTierMeta(s);

  const growthWeights =
    multiplier >= 1.0
      ? [0, 0.04, 0.12, 0.28, 0.58, 1.0]
      : [0, 0.18, 0.42, 0.68, 0.88, 1.0];

  const foldTrajectory =
    s >= 48
      ? [1.0, 0.9, 0.8, 1.1, 1.4, 1.1]
      : s >= 25
        ? [1.0, 0.8, 0.7, 0.9, 1.2, 0.8]
        : [1.0, 0.8, 0.6, 0.7, 0.9, 0.5];

  const curve: BullPhasePoint[] = BEAR_PHASES.map((phase, idx) => ({
    phase,
    stayConsistent: roundOne(1.0 + (multiplier - 1.0) * growthWeights[idx]),
    foldToday: foldTrajectory[idx],
  }));

  return {
    multiplier,
    multiplierLabel,
    projectedFrom10k,
    projectedFrom10kLabel,
    exitTier,
    curve,
  };
}

export function computePillarsFromCalibration(cal: CalibrationInput): {
  pillars: ToughnessPillars;
  normalized: CalibrationInput;
} {
  const normalized = normalizeCalibration(cal);
  const consistency = clampInt(
    Math.round((normalized.activeWeeks / 52) * PILLAR_MAX.consistency),
    0,
    PILLAR_MAX.consistency
  );
  const redDayGrit = clampInt(
    Math.round((normalized.redDayGrit / 100) * PILLAR_MAX.redDayGrit),
    0,
    PILLAR_MAX.redDayGrit
  );
  const streak = clampInt(
    Math.round((normalized.longestStreakDays / 90) * PILLAR_MAX.streak),
    0,
    PILLAR_MAX.streak
  );
  const builderSignal = clampInt(
    Math.round((normalized.builderSignal / 100) * PILLAR_MAX.builderSignal),
    0,
    PILLAR_MAX.builderSignal
  );
  const total = clampInt(
    consistency + redDayGrit + streak + builderSignal,
    0,
    100
  );

  return {
    pillars: {
      consistency,
      redDayGrit,
      streak,
      builderSignal,
      total,
    },
    normalized,
  };
}

function buildBadges(params: {
  score: number;
  activeBearWeeks: number;
  redDayGritPts: number;
  longestStreakDays: number;
  builderSignalPts: number;
  postsAnalyzed: number;
  posts?: ClassifiedPost[];
}): ToughnessBadge[] {
  const {
    score,
    activeBearWeeks,
    redDayGritPts,
    longestStreakDays,
    builderSignalPts,
    postsAnalyzed,
    posts = [],
  } = params;

  const badges: ToughnessBadge[] = [];

  if (activeBearWeeks >= 44) {
    badges.push({
      id: '52-week-cockroach',
      label: '52-WEEK COCKROACH',
      desc: `showed up ${activeBearWeeks}/52 weeks through bear market chop`,
    });
  }
  if (redDayGritPts >= 20) {
    badges.push({
      id: 'extreme-fear-grinder',
      label: 'EXTREME FEAR GRINDER',
      desc: 'kept posting & accumulating while F&G plunged under 30',
    });
  }
  if (longestStreakDays >= 45) {
    badges.push({
      id: 'unbroken-streak',
      label: 'IRON CONVICTION STREAK',
      desc: `${longestStreakDays}-day unbroken bear grind without folding`,
    });
  }
  if (builderSignalPts >= 16) {
    badges.push({
      id: 'shipped-in-the-dark',
      label: 'SHIPPED IN THE DARK',
      desc: 'built & shared alpha while weak hands panic-posted',
    });
  }

  // Timeline-specific easter-egg badges when posts are available
  if (posts.length > 0) {
    const gmExtreme = posts.filter(
      (p) => /\bgm\b/i.test(p.text) && p.fngOnDay <= 20
    );
    if (gmExtreme.length >= 3) {
      badges.push({
        id: 'gm-warrior',
        label: 'GM WARRIOR',
        desc: `posted "gm" ${gmExtreme.length}x while F&G was under 20`,
      });
    }

    const nightPosts = posts.filter((p) => {
      const hour = new Date(p.createdAt).getUTCHours();
      return hour >= 1 && hour <= 5 && p.fngOnDay < 35;
    });
    if (nightPosts.length >= 3) {
      badges.push({
        id: 'night-shift',
        label: 'NIGHT SHIFT DEGEN',
        desc: `${nightPosts.length} crash posts between 1–5am utc`,
      });
    }

    const bottomCalls = posts.filter(
      (p) => /\bbottom\b/i.test(p.text) && p.fngOnDay < 35
    );
    if (bottomCalls.length >= 2) {
      badges.push({
        id: 'bottom-caller',
        label: 'BOTTOM CALLER',
        desc: `called "bottom" ${bottomCalls.length}x during red candles`,
      });
    }

    const ratioPost = posts.find(
      (p) => p.replies > p.likes && p.replies >= 8 && p.fngOnDay < 40
    );
    if (ratioPost) {
      badges.push({
        id: 'ratio-magnet',
        label: 'RATIO MAGNET',
        desc: 'survived a fear-day ratio without deleting',
      });
    }
  }

  if (badges.length === 0 && (postsAnalyzed > 0 || score < 25)) {
    if (score < 25) {
      badges.push({
        id: 'grass-toucher',
        label: 'CERTIFIED GRASS TOUCHER',
        desc: 'preserved mental sanity while CT burned',
      });
    } else {
      badges.push({
        id: 'trench-regular',
        label: 'TRENCH REGULAR',
        desc: `logged ${activeBearWeeks} active bear weeks without full capitulation`,
      });
    }
  }

  return badges.slice(0, 4);
}

function buildCopyForReport(params: {
  score: number;
  tierId: TierId;
  activeBearWeeks: number;
  longestStreakDays: number;
  redDaysPosted: number;
  bullProjection: BullProjection;
  sourceMode: DataSourceMode;
}): {
  verdictFlex: string;
  verdictRoast: string;
  headlineFlex: string;
  headlineRoast: string;
} {
  const {
    score,
    tierId,
    activeBearWeeks,
    longestStreakDays,
    redDaysPosted,
    bullProjection,
    sourceMode,
  } = params;

  if (sourceMode === 'protected') {
    return {
      headlineFlex: 'locked timeline — stealth trenches mode',
      headlineRoast: 'private account hiding 2026 meltdowns 👀',
      verdictFlex:
        'posts are protected. calibrate your real 2026 habits below to project your bull payoff.',
      verdictRoast:
        'locked the door so ct cant audit the panic sells. tune sliders below 💀',
    };
  }

  if (sourceMode === 'no_posts') {
    return {
      headlineFlex: '0 bear posts on record — clean slate',
      headlineRoast: 'witness protection all 2026 😭',
      verdictFlex:
        'zero public 2026 bear posts found. use the 4 habit sliders below to score your real grit.',
      verdictRoast:
        'no public receipts found. either touched grass all year or nuked the crashouts 💀',
    };
  }

  switch (tierId) {
    case 'iron_titan':
      return {
        headlineFlex: `${score}/100 iron titan -> ${bullProjection.multiplierLabel} bull payoff`,
        headlineRoast: `zero grass touched in ${activeBearWeeks} weeks (${bullProjection.multiplierLabel} cope) 💀`,
        verdictFlex: `unbreakable bear titan. showed up ${activeBearWeeks}/52 weeks with a ${longestStreakDays}d streak — stay this consistent and $10k compounds toward ${bullProjection.projectedFrom10kLabel}.`,
        verdictRoast: `refused to log off across ${activeBearWeeks} brutal weeks. screen time undefeated, sleep schedule obliterated 💀`,
      };
    case 'bear_warlord':
      return {
        headlineFlex: `${score}/100 warlord -> ${bullProjection.multiplierLabel} bull trajectory`,
        headlineRoast: `camped in red candles all year for ${bullProjection.multiplierLabel} upside 👀`,
        verdictFlex: `battle-tested across ${activeBearWeeks} bear weeks and ${redDaysPosted} extreme-fear days. keep this pace and $10k scales to ${bullProjection.projectedFrom10kLabel}.`,
        verdictRoast: `grinded ${longestStreakDays}d straight through chop instead of touching grass. certified warlord 😭`,
      };
    case 'trench_survivor':
      return {
        headlineFlex: `${score}/100 survivor -> ${bullProjection.multiplierLabel} bull upside`,
        headlineRoast: 'survived chop mostly by muting portfolio alerts 💀',
        verdictFlex: `held the line across ${activeBearWeeks} bear weeks when weak hands folded. stay consistent to push $10k toward ${bullProjection.projectedFrom10kLabel}.`,
        verdictRoast: `showed up for relief bounces, muted notifs on 3am nukes. mid-curve grit still clears ${bullProjection.multiplierLabel} tho 👀`,
      };
    case 'part_time_copium':
      return {
        headlineFlex: `${score}/100 baseline -> ${bullProjection.multiplierLabel} bull recovery`,
        headlineRoast: 'part-time tourist. logged in only for green candles 😭',
        verdictFlex: `protected peace across ${activeBearWeeks} active weeks. lock back in now before rotation starts or cap out at ${bullProjection.projectedFrom10kLabel}.`,
        verdictRoast: `vanished every time btc lost support. ${bullProjection.exitTier.toLowerCase()} trajectory (${bullProjection.multiplierLabel}) unless u lock in 💀`,
      };
    case 'paper_tourist':
      return {
        headlineFlex: `${score}/100 starting base -> time to lock in`,
        headlineRoast: `certified exit liquidity (${bullProjection.multiplierLabel} trajectory) 😭`,
        verdictFlex: `light bear footprint (${activeBearWeeks} active weeks), high mental peace. start showing up daily now before bull rotation leaves u behind.`,
        verdictRoast: `ghosted ct the second support broke. folding here locks u into ${bullProjection.projectedFrom10kLabel} — wake up 💀`,
      };
  }
}

export function buildReportFromCalibration(
  handle: string,
  cal: CalibrationInput,
  avatarUrl: string | null = null
): ToughnessReport {
  const cleanHandle = sanitizeHandleLocal(handle);
  const { pillars, normalized } = computePillarsFromCalibration(cal);
  const score = pillars.total;
  const tierMeta = getTierMeta(score);
  const bullProjection = computeBullProjection(score);
  const redDaysPosted = Math.round((normalized.redDayGrit / 100) * 42);

  const badges = buildBadges({
    score,
    activeBearWeeks: normalized.activeWeeks,
    redDayGritPts: pillars.redDayGrit,
    longestStreakDays: normalized.longestStreakDays,
    builderSignalPts: pillars.builderSignal,
    postsAnalyzed: 0,
  });

  const copy = buildCopyForReport({
    score,
    tierId: tierMeta.tierId,
    activeBearWeeks: normalized.activeWeeks,
    longestStreakDays: normalized.longestStreakDays,
    redDaysPosted,
    bullProjection,
    sourceMode: 'calibrated',
  });

  return {
    handle: cleanHandle,
    displayName: cleanHandle,
    avatarUrl,
    sourceMode: 'calibrated',
    sourceLabel: 'SELF-CHECKED // 2026 BEAR GRIT',
    sourceExplanation: `Self-calibrated from your inputs (${normalized.activeWeeks}/52 bear weeks, ${normalized.redDayGrit}% red-day grit, ${normalized.longestStreakDays}d streak, ${normalized.builderSignal}% builder signal). Formula: ${pillars.consistency}/30 + ${pillars.redDayGrit}/25 + ${pillars.streak}/25 + ${pillars.builderSignal}/20 = ${score}/100 -> ${bullProjection.multiplierLabel} bull curve.`,
    analyzedAt: new Date().toISOString(),
    postsAnalyzed: 0,
    activeBearWeeks: normalized.activeWeeks,
    longestStreakDays: normalized.longestStreakDays,
    redDaysPosted,
    score,
    tierId: tierMeta.tierId,
    tierName: tierMeta.tierName,
    tierRank: tierMeta.tierRank,
    artPath: tierMeta.artPath,
    pillars,
    bullProjection,
    receipts: [],
    badges,
    ...copy,
    calibration: normalized,
  };
}

function getIsoWeekKey(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/**
 * Longest unbroken active span allowing <=48h between posts so real CT posting
 * cadence is rewarded fairly without inflating multi-week ghosts.
 */
function computeLongestStreakDays(postedDays: Set<string>): number {
  if (postedDays.size === 0) return 0;
  const sorted = Array.from(postedDays).sort();
  let best = 1;
  let current = 1;

  for (let i = 1; i < sorted.length; i++) {
    const prevMs = new Date(`${sorted[i - 1]}T00:00:00Z`).getTime();
    const currMs = new Date(`${sorted[i]}T00:00:00Z`).getTime();
    const diffDays = Math.round((currMs - prevMs) / 86400000);
    if (diffDays >= 1 && diffDays <= 2) {
      current += diffDays;
      if (current > best) best = current;
    } else if (diffDays > 2) {
      current = 1;
    }
  }
  return best;
}

function buildMeltdownTag(post: ClassifiedPost): string {
  const hour = new Date(post.createdAt).getUTCHours();
  if (post.replies > post.likes && post.replies >= 5) return 'RATIO MAGNET';
  if (hour >= 1 && hour <= 5) return '3AM MELTDOWN';
  const letters = post.text.replace(/[^a-zA-Z]/g, '');
  const uppers = letters.replace(/[^A-Z]/g, '').length;
  if (letters.length >= 10 && uppers / letters.length > 0.5) return 'CAPSLOCK CRASH';
  if (post.fngOnDay <= 14) return 'EXTREME FEAR CRASHOUT';
  return 'UNFILTERED RECEIPT';
}

function buildToughTag(post: ClassifiedPost): string {
  if (post.fngOnDay <= 12) return 'BLACK MONDAY SURVIVOR';
  if (post.classification === 'build') return 'SHIPPED IN FEAR';
  if (post.classification === 'fud_fighting') return 'FUD FIGHTER';
  if (post.fngOnDay < 30) return 'RED-DAY GRIT';
  return 'CONVICTION POST';
}

function selectReceipts(posts: ClassifiedPost[]): BearReceipt[] {
  const safePosts = posts.filter(
    (p) => p.safeToFeature && isPostSafeToFeature(p.text) && p.text.trim().length >= 10
  );
  if (safePosts.length === 0) return [];

  const engScore = (p: ClassifiedPost) =>
    Math.min(35, Math.round(Math.log10(p.likes + p.replies * 2 + p.retweets * 2 + 1) * 14));

  const toughestRanked = safePosts
    .filter(
      (p) =>
        p.classification === 'build' ||
        p.classification === 'fud_fighting' ||
        (p.fngOnDay < 30 && p.classification === 'neutral')
    )
    .map((p) => {
      const classBoost =
        p.classification === 'build' ? 24 : p.classification === 'fud_fighting' ? 20 : 8;
      const fearBoost = Math.max(0, 40 - p.fngOnDay);
      return {
        post: p,
        rank: fearBoost * 1.4 + classBoost + engScore(p),
      };
    })
    .sort((a, b) => b.rank - a.rank);

  const meltdownRanked = safePosts
    .filter(
      (p) =>
        p.classification === 'rage' ||
        p.classification === 'panic' ||
        p.classification === 'cope' ||
        p.emotionIntensity >= 60
    )
    .map((p) => {
      const classBoost =
        p.classification === 'rage'
          ? 26
          : p.classification === 'panic'
            ? 18
            : p.classification === 'cope'
              ? 10
              : 0;
      return {
        post: p,
        rank: p.emotionIntensity * 0.7 + classBoost + engScore(p),
      };
    })
    .sort((a, b) => b.rank - a.rank);

  const picked: BearReceipt[] = [];
  const usedIds = new Set<string>();

  const toReceipt = (
    p: ClassifiedPost,
    kind: BearReceipt['kind']
  ): BearReceipt => ({
    id: p.id,
    text: p.text.trim().slice(0, 220),
    date: p.createdAt.slice(0, 10),
    fngOnDay: p.fngOnDay,
    likes: p.likes,
    replies: p.replies,
    retweets: p.retweets,
    kind,
    tag: kind === 'toughest_post' ? buildToughTag(p) : buildMeltdownTag(p),
  });

  for (const item of toughestRanked) {
    if (picked.filter((r) => r.kind === 'toughest_post').length >= 2) break;
    if (!usedIds.has(item.post.id)) {
      usedIds.add(item.post.id);
      picked.push(toReceipt(item.post, 'toughest_post'));
    }
  }

  for (const item of meltdownRanked) {
    if (picked.filter((r) => r.kind === 'unfiltered_meltdown').length >= 2) break;
    if (!usedIds.has(item.post.id)) {
      usedIds.add(item.post.id);
      picked.push(toReceipt(item.post, 'unfiltered_meltdown'));
    }
  }

  // Backfill up to 4 receipts with remaining top-engaged safe posts if sparse
  if (picked.length < 4) {
    const remaining = [...safePosts].sort((a, b) => engScore(b) - engScore(a));
    for (const p of remaining) {
      if (picked.length >= 4) break;
      if (!usedIds.has(p.id)) {
        usedIds.add(p.id);
        const kind: BearReceipt['kind'] =
          p.classification === 'rage' || p.classification === 'panic'
            ? 'unfiltered_meltdown'
            : 'toughest_post';
        picked.push(toReceipt(p, kind));
      }
    }
  }

  return picked;
}

export function buildReportFromPosts(params: {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  posts: ClassifiedPost[];
  fngPoints: FngPoint[];
  sourceMode?: DataSourceMode;
  sourceLabel?: string;
  sourceExplanation?: string;
  calibration?: CalibrationInput;
}): ToughnessReport {
  const cleanHandle = sanitizeHandleLocal(params.handle);
  const fngMap = getFngMap(params.fngPoints);
  const effectivePosts = params.sourceMode === 'protected' ? [] : params.posts;

  const isProtected = params.sourceMode === 'protected';
  const isEmpty = effectivePosts.length === 0;
  const resolvedSourceMode: DataSourceMode = isProtected
    ? 'protected'
    : isEmpty && params.sourceMode !== 'demo_archetype'
      ? 'no_posts'
      : params.sourceMode ?? 'live_x';

  if (isEmpty) {
    const zeroPillars: ToughnessPillars = {
      consistency: 0,
      redDayGrit: 0,
      streak: 0,
      builderSignal: 0,
      total: 0,
    };
    const tierMeta = getTierMeta(0);
    const bullProjection = computeBullProjection(0);
    const copy = buildCopyForReport({
      score: 0,
      tierId: tierMeta.tierId,
      activeBearWeeks: 0,
      longestStreakDays: 0,
      redDaysPosted: 0,
      bullProjection,
      sourceMode: resolvedSourceMode,
    });

    const defaultLabel =
      resolvedSourceMode === 'protected'
        ? 'LIVE X // PROTECTED ACCOUNT'
        : 'LIVE X // 0 BEAR POSTS FOUND';
    const defaultExplanation =
      resolvedSourceMode === 'protected'
        ? `@${cleanHandle} has protected posts on X — we never fabricate stats. Use the 4 habit sliders below to score your bear grit.`
        : `No public 2026 posts found for @${cleanHandle}. We never fabricate stats — use the 4 habit sliders below to calibrate your score.`;

    return {
      handle: cleanHandle,
      displayName: params.displayName || cleanHandle,
      avatarUrl: params.avatarUrl,
      sourceMode: resolvedSourceMode,
      sourceLabel: params.sourceLabel || defaultLabel,
      sourceExplanation: params.sourceExplanation || defaultExplanation,
      analyzedAt: new Date().toISOString(),
      postsAnalyzed: 0,
      activeBearWeeks: 0,
      longestStreakDays: 0,
      redDaysPosted: 0,
      score: 0,
      tierId: tierMeta.tierId,
      tierName: tierMeta.tierName,
      tierRank: tierMeta.tierRank,
      artPath: tierMeta.artPath,
      pillars: zeroPillars,
      bullProjection,
      receipts: [],
      badges: buildBadges({
        score: 0,
        activeBearWeeks: 0,
        redDayGritPts: 0,
        longestStreakDays: 0,
        builderSignalPts: 0,
        postsAnalyzed: 0,
      }),
      ...copy,
      ...(params.calibration ? { calibration: normalizeCalibration(params.calibration) } : {}),
    };
  }

  const postedDays = new Set<string>();
  const activeWeeks = new Set<string>();
  const redDays = new Set<string>();

  for (const p of effectivePosts) {
    const day = p.createdAt.slice(0, 10);
    postedDays.add(day);
    activeWeeks.add(getIsoWeekKey(day));
    const fng = fngMap.get(day) ?? p.fngOnDay ?? lookupFngForDate(day, fngMap);
    if (fng < 30) {
      redDays.add(day);
    }
  }

  const activeBearWeeks = Math.min(52, activeWeeks.size);
  const redDaysPosted = redDays.size;
  const longestStreakDays = computeLongestStreakDays(postedDays);

  // Pillar 1: Consistency (0-30)
  const consistency = clampInt(
    Math.round((activeBearWeeks / 52) * PILLAR_MAX.consistency),
    0,
    PILLAR_MAX.consistency
  );

  // Pillar 2: Red-Day Grit (0-25, F&G < 30)
  const totalFngRedDays = params.fngPoints.filter((pt) => pt.value < 30).length;
  const redDayTarget = Math.min(42, Math.max(10, Math.round(totalFngRedDays * 0.28)));
  const redDayRatio = Math.min(1, redDaysPosted / redDayTarget);
  const redDayGrit = clampInt(
    Math.round(redDayRatio * PILLAR_MAX.redDayGrit),
    0,
    PILLAR_MAX.redDayGrit
  );

  // Pillar 3: Conviction Streak (0-25, unbroken grind capped at 90 days)
  const streak = clampInt(
    Math.round((Math.min(90, longestStreakDays) / 90) * PILLAR_MAX.streak),
    0,
    PILLAR_MAX.streak
  );

  // Pillar 4: Builder & Alpha Signal (0-20)
  const buildCount = effectivePosts.filter((p) => p.classification === 'build').length;
  const fightCount = effectivePosts.filter((p) => p.classification === 'fud_fighting').length;
  const copeCount = effectivePosts.filter((p) => p.classification === 'cope').length;
  const panicCount = effectivePosts.filter((p) => p.classification === 'panic').length;
  const rageCount = effectivePosts.filter((p) => p.classification === 'rage').length;
  const spreadCount = effectivePosts.filter((p) => p.classification === 'fud_spreading').length;

  const positive = buildCount * 1.2 + fightCount * 1.0;
  const negative =
    panicCount * 1.3 + spreadCount * 1.2 + rageCount * 0.8 + copeCount * 0.5;

  let builderSignalPct: number;
  if (positive + negative === 0) {
    builderSignalPct = 40;
  } else {
    const ratio = positive / (positive + negative);
    const activityShare = Math.min(
      1,
      (buildCount + fightCount) / Math.max(3, effectivePosts.length * 0.3)
    );
    builderSignalPct = clampInt(Math.round(ratio * 75 + activityShare * 25), 5, 100);
  }
  const builderSignal = clampInt(
    Math.round((builderSignalPct / 100) * PILLAR_MAX.builderSignal),
    0,
    PILLAR_MAX.builderSignal
  );

  const total = clampInt(
    consistency + redDayGrit + streak + builderSignal,
    0,
    100
  );
  const pillars: ToughnessPillars = {
    consistency,
    redDayGrit,
    streak,
    builderSignal,
    total,
  };

  const tierMeta = getTierMeta(total);
  const bullProjection = computeBullProjection(total);
  const receipts = selectReceipts(effectivePosts);
  const badges = buildBadges({
    score: total,
    activeBearWeeks,
    redDayGritPts: redDayGrit,
    longestStreakDays,
    builderSignalPts: builderSignal,
    postsAnalyzed: effectivePosts.length,
    posts: effectivePosts,
  });

  const copy = buildCopyForReport({
    score: total,
    tierId: tierMeta.tierId,
    activeBearWeeks,
    longestStreakDays,
    redDaysPosted,
    bullProjection,
    sourceMode: resolvedSourceMode,
  });

  const nonEnPosts = effectivePosts.filter(
    (p) => p.lang && p.lang !== 'en' && p.lang !== 'und'
  ).length;
  const nonEnNote =
    nonEnPosts / effectivePosts.length > 0.5
      ? ' Note: mostly non-English timeline detected; English builder-keyword detection may undercount local slang.'
      : '';

  const defaultSourceLabel =
    resolvedSourceMode === 'demo_archetype'
      ? 'SAMPLE ARCHETYPE'
      : 'LIVE X TIMELINE // 2026 BEAR AUDIT';
  const defaultSourceExplanation =
    resolvedSourceMode === 'demo_archetype'
      ? `Sample archetype (${effectivePosts.length} 2026 posts across ${activeBearWeeks}/52 weeks, ${redDaysPosted} red days F&G < 30, ${longestStreakDays}d streak) -> ${total}/100 (${bullProjection.multiplierLabel} bull curve).`
      : `Analyzed ${effectivePosts.length} public 2026 X posts across ${activeBearWeeks}/52 bear weeks & ${redDaysPosted} red days (F&G < 30). Formula: ${consistency}/30 + ${redDayGrit}/25 + ${streak}/25 + ${builderSignal}/20 = ${total}/100.${nonEnNote}`;

  const derivedCalibration: CalibrationInput = params.calibration
    ? normalizeCalibration(params.calibration)
    : {
        activeWeeks: activeBearWeeks,
        redDayGrit: clampInt(Math.round(redDayRatio * 100), 0, 100),
        longestStreakDays: clampInt(longestStreakDays, 0, 90),
        builderSignal: builderSignalPct,
      };

  return {
    handle: cleanHandle,
    displayName: params.displayName || cleanHandle,
    avatarUrl: params.avatarUrl,
    sourceMode: resolvedSourceMode,
    sourceLabel: params.sourceLabel || defaultSourceLabel,
    sourceExplanation: params.sourceExplanation || defaultSourceExplanation,
    analyzedAt: new Date().toISOString(),
    postsAnalyzed: effectivePosts.length,
    activeBearWeeks,
    longestStreakDays,
    redDaysPosted,
    score: total,
    tierId: tierMeta.tierId,
    tierName: tierMeta.tierName,
    tierRank: tierMeta.tierRank,
    artPath: tierMeta.artPath,
    pillars,
    bullProjection,
    receipts,
    badges,
    ...copy,
    ...(resolvedSourceMode === 'demo_archetype' || params.calibration
      ? { calibration: derivedCalibration }
      : {}),
  };
}

export function compareReports(
  userA: ToughnessReport,
  userB: ToughnessReport
): VersusReport {
  const diff = userA.score - userB.score;
  const scoreDiff = Math.abs(diff);
  const multDelta = Math.abs(
    userA.bullProjection.multiplier - userB.bullProjection.multiplier
  );
  const multiplierDiff =
    scoreDiff === 0 && multDelta === 0 ? '0.0x' : `+${multDelta.toFixed(1)}x`;

  if (diff > 0) {
    return {
      userA,
      userB,
      winner: 'A',
      scoreDiff,
      multiplierDiff,
      headline: `@${userA.handle} mogged @${userB.handle} by +${scoreDiff} toughness pts 💀`,
      subline: `${userA.bullProjection.multiplierLabel} projected bull payoff vs ${userB.bullProjection.multiplierLabel} (${multiplierDiff} bull edge).`,
    };
  }
  if (diff < 0) {
    return {
      userA,
      userB,
      winner: 'B',
      scoreDiff,
      multiplierDiff,
      headline: `@${userB.handle} mogged @${userA.handle} by +${scoreDiff} toughness pts 💀`,
      subline: `${userB.bullProjection.multiplierLabel} projected bull payoff vs ${userA.bullProjection.multiplierLabel} (${multiplierDiff} bull edge).`,
    };
  }
  return {
    userA,
    userB,
    winner: 'TIE',
    scoreDiff: 0,
    multiplierDiff,
    headline: `@${userA.handle} & @${userB.handle} deadlocked at ${userA.score}/100 👀`,
    subline: `identical ${userA.bullProjection.multiplierLabel} bull trajectory. bear-market twins.`,
  };
}

function readParam(
  searchParams:
    | URLSearchParams
    | Record<string, string | string[] | undefined>,
  key: string
): string | null {
  if (searchParams instanceof URLSearchParams) {
    return searchParams.get(key);
  }
  const val = searchParams[key];
  if (Array.isArray(val)) return val[0] ?? null;
  return typeof val === 'string' ? val : null;
}

function parseStrictInt(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const num = Number(raw);
  if (!Number.isFinite(num)) return null;
  return num;
}

/**
 * Parses short shareable calibration query params (?w=42&r=85&s=34&b=80).
 * Requires all four params to be numeric so unrelated URL params never trigger false calibration.
 */
export function parseCalibrationParams(
  searchParams:
    | URLSearchParams
    | Record<string, string | string[] | undefined>
    | null
    | undefined
): CalibrationInput | null {
  if (!searchParams) return null;

  const w = parseStrictInt(readParam(searchParams, 'w'));
  const r = parseStrictInt(readParam(searchParams, 'r'));
  const s = parseStrictInt(readParam(searchParams, 's'));
  const b = parseStrictInt(readParam(searchParams, 'b'));

  if (w === null || r === null || s === null || b === null) {
    return null;
  }

  return normalizeCalibration({
    activeWeeks: w,
    redDayGrit: r,
    longestStreakDays: s,
    builderSignal: b,
  });
}

/**
 * Encodes CalibrationInput into short query parameters without leading '?'
 * (e.g. "w=42&r=85&s=34&b=80").
 */
export function encodeCalibrationParams(cal: CalibrationInput): string {
  const n = normalizeCalibration(cal);
  const params = new URLSearchParams({
    w: String(n.activeWeeks),
    r: String(n.redDayGrit),
    s: String(n.longestStreakDays),
    b: String(n.builderSignal),
  });
  return params.toString();
}

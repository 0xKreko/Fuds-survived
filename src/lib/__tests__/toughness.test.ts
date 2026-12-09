import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as getDossierRoute } from '@/app/api/dossier/[handle]/route';
import { GET as getLeaderboardRoute } from '@/app/api/leaderboard/route';
import { classifyPostHeuristic } from '@/lib/classifier';
import { buildFallbackFngHistory, getFngMap } from '@/lib/fng';
import { buildVersusShareIntent, buildXShareIntent } from '@/lib/share';
import {
  BEAR_PHASES,
  buildReportFromCalibration,
  buildReportFromPosts,
  compareReports,
  computeBullProjection,
  encodeCalibrationParams,
  getTierMeta,
  parseCalibrationParams,
} from '@/lib/toughness-engine';
import {
  getOrBuildToughnessReport,
  getToughnessLeaderboard,
} from '@/lib/toughness-service';

describe('Bull Projection & Tier Meta', () => {
  it('maps score bands smoothly and monotonically inside documented ranges', () => {
    let prevMult = 0;
    for (let s = 0; s <= 100; s++) {
      const proj = computeBullProjection(s);
      expect(proj.multiplier).toBeGreaterThanOrEqual(prevMult);
      prevMult = proj.multiplier;

      if (s < 20) {
        expect(proj.multiplier).toBeGreaterThanOrEqual(0.4);
        expect(proj.multiplier).toBeLessThanOrEqual(0.9);
      } else if (s <= 39) {
        expect(proj.multiplier).toBeGreaterThanOrEqual(1.1);
        expect(proj.multiplier).toBeLessThanOrEqual(3.2);
      } else if (s <= 59) {
        expect(proj.multiplier).toBeGreaterThanOrEqual(3.5);
        expect(proj.multiplier).toBeLessThanOrEqual(8.5);
      } else if (s <= 79) {
        expect(proj.multiplier).toBeGreaterThanOrEqual(9.0);
        expect(proj.multiplier).toBeLessThanOrEqual(21.0);
      } else if (s <= 94) {
        expect(proj.multiplier).toBeGreaterThanOrEqual(22.0);
        expect(proj.multiplier).toBeLessThanOrEqual(38.0);
      } else {
        expect(proj.multiplier).toBeGreaterThanOrEqual(39.0);
        expect(proj.multiplier).toBeLessThanOrEqual(50.0);
      }

      expect(proj.curve).toHaveLength(6);
      expect(proj.curve.map((p) => p.phase)).toEqual([...BEAR_PHASES]);
      for (const pt of proj.curve) {
        expect(pt.foldToday).toBeGreaterThanOrEqual(0.5);
        expect(pt.foldToday).toBeLessThanOrEqual(1.4);
      }
      expect(proj.curve[5].stayConsistent).toBe(proj.multiplier);
    }
  });

  it('assigns exact tier thresholds and .jpg art paths', () => {
    expect(getTierMeta(100)).toMatchObject({
      tierId: 'iron_titan',
      tierName: 'IRON TITAN',
      artPath: '/art/tier-titan.jpg',
      exitTier: 'RETIRE THE BLOODLINE',
    });
    expect(getTierMeta(88).tierId).toBe('iron_titan');
    expect(getTierMeta(87).tierId).toBe('bear_warlord');
    expect(getTierMeta(70)).toMatchObject({
      tierId: 'bear_warlord',
      artPath: '/art/tier-warlord.jpg',
      exitTier: 'LIFE-CHANGING BAG',
    });
    expect(getTierMeta(69).tierId).toBe('trench_survivor');
    expect(getTierMeta(48)).toMatchObject({
      tierId: 'trench_survivor',
      artPath: '/art/tier-survivor.jpg',
      exitTier: 'NO MORE 9-TO-5',
    });
    expect(getTierMeta(47).tierId).toBe('part_time_copium');
    expect(getTierMeta(25)).toMatchObject({
      tierId: 'part_time_copium',
      artPath: '/art/tier-tourist.jpg',
      exitTier: 'USED HONDA CIVIC',
    });
    expect(getTierMeta(24)).toMatchObject({
      tierId: 'paper_tourist',
      artPath: '/art/tier-tourist.jpg',
      exitTier: 'EXIT LIQUIDITY',
    });
  });
});

describe('Calibration Parsing & Self-Check Builder', () => {
  it('parses and encodes short w/r/s/b calibration params cleanly', () => {
    const params = new URLSearchParams('w=42&r=85&s=34&b=80');
    const parsed = parseCalibrationParams(params);
    expect(parsed).toEqual({
      activeWeeks: 42,
      redDayGrit: 85,
      longestStreakDays: 34,
      builderSignal: 80,
    });
    expect(encodeCalibrationParams(parsed!)).toBe('w=42&r=85&s=34&b=80');

    // Clamps out-of-range inputs cleanly
    const clamped = parseCalibrationParams({
      w: '999',
      r: '-5',
      s: '120',
      b: '101',
    });
    expect(clamped).toEqual({
      activeWeeks: 52,
      redDayGrit: 0,
      longestStreakDays: 90,
      builderSignal: 100,
    });

    // Requires all 4 numeric params
    expect(parseCalibrationParams(new URLSearchParams('w=42&r=85'))).toBeNull();
    expect(parseCalibrationParams(new URLSearchParams('w=abc&r=85&s=34&b=80'))).toBeNull();
  });

  it('builds honest calibrated reports without fabricating receipts', () => {
    const report = buildReportFromCalibration('0xTestAnon', {
      activeWeeks: 42,
      redDayGrit: 85,
      longestStreakDays: 34,
      builderSignal: 80,
    });

    expect(report.sourceMode).toBe('calibrated');
    expect(report.sourceLabel).toBe('SELF-CHECKED // 2026 BEAR GRIT');
    expect(report.receipts).toHaveLength(0);
    expect(report.pillars.total).toBe(
      report.pillars.consistency +
        report.pillars.redDayGrit +
        report.pillars.streak +
        report.pillars.builderSignal
    );
    expect(report.score).toBe(report.pillars.total);
    expect(report.calibration).toEqual({
      activeWeeks: 42,
      redDayGrit: 85,
      longestStreakDays: 34,
      builderSignal: 80,
    });
  });
});

describe('Posts Engine & Safety Filtering', () => {
  const fngPoints = buildFallbackFngHistory();
  const fngMap = getFngMap(fngPoints);

  it('blocks slurs and harassment from receipts', () => {
    const posts = [
      classifyPostHeuristic(
        {
          id: 'unsafe-1',
          createdAt: '2026-08-05T03:00:00Z',
          text: 'go kys and dox the dev right now!!',
          likes: 999,
          retweets: 100,
          replies: 200,
        },
        fngMap
      ),
      classifyPostHeuristic(
        {
          id: 'safe-1',
          createdAt: '2026-08-05T03:15:00Z',
          text: 'F&G AT 8. BLACK MONDAY NUKE. STILL SHIPPING FOR THE TRENCHES!!',
          likes: 250,
          retweets: 40,
          replies: 30,
        },
        fngMap
      ),
    ];

    const report = buildReportFromPosts({
      handle: 'tester',
      displayName: 'Tester',
      avatarUrl: null,
      posts,
      fngPoints,
      sourceMode: 'live_x',
    });

    expect(report.receipts.map((r) => r.id)).not.toContain('unsafe-1');
    expect(report.receipts.map((r) => r.id)).toContain('safe-1');
  });

  it('never fabricates stats for empty or protected timelines', () => {
    const empty = buildReportFromPosts({
      handle: 'zen_monk',
      displayName: 'Zen Monk',
      avatarUrl: null,
      posts: [],
      fngPoints,
    });
    expect(empty.sourceMode).toBe('no_posts');
    expect(empty.score).toBe(0);
    expect(empty.postsAnalyzed).toBe(0);
    expect(empty.receipts).toHaveLength(0);

    const locked = buildReportFromPosts({
      handle: 'locked_anon',
      displayName: 'Locked',
      avatarUrl: null,
      posts: [],
      fngPoints,
      sourceMode: 'protected',
    });
    expect(locked.sourceMode).toBe('protected');
    expect(locked.score).toBe(0);
  });
});

describe('Toughness Service, Demo Archetypes, Leaderboard, Share & API Routes', () => {
  it('computes all 5 featured demo archetypes accurately through the engine', async () => {
    const kreko = await getOrBuildToughnessReport('0xKreko');
    const intern = await getOrBuildToughnessReport('trench_intern');
    const midcurve = await getOrBuildToughnessReport('midcurve_dev');
    const tourist = await getOrBuildToughnessReport('ct_tourist');
    const ghosted = await getOrBuildToughnessReport('ghosted_degen');

    expect(kreko.score).toBe(94);
    expect(kreko.tierId).toBe('iron_titan');
    expect(kreko.avatarUrl).toBe('/avatars/kreko.jpg');
    expect(kreko.sourceMode).toBe('demo_archetype');
    expect(kreko.sourceLabel).toBe('SAMPLE ARCHETYPE');
    expect(kreko.receipts.length).toBeGreaterThanOrEqual(2);

    expect(intern.score).toBe(76);
    expect(intern.tierId).toBe('bear_warlord');

    expect(midcurve.score).toBe(58);
    expect(midcurve.tierId).toBe('trench_survivor');

    expect(tourist.score).toBe(31);
    expect(tourist.tierId).toBe('part_time_copium');

    expect(ghosted.score).toBe(14);
    expect(ghosted.tierId).toBe('paper_tourist');
  });

  it('serves deterministic starter preview for arbitrary handles when uncalibrated', async () => {
    const a = await getOrBuildToughnessReport('random_anon_99');
    const b = await getOrBuildToughnessReport('random_anon_99');

    expect(a.sourceMode).toBe('demo_archetype');
    expect(a.sourceLabel).toBe('SAMPLE PREVIEW — TUNE UR REAL HABITS BELOW');
    expect(a.calibration).toBeDefined();
    expect(a.receipts).toHaveLength(0);
    expect(a.score).toBe(b.score);
    expect(a.calibration).toEqual(b.calibration);
  });

  it('compares two reports cleanly and formats X share intents', async () => {
    const kreko = await getOrBuildToughnessReport('0xKreko');
    const tourist = await getOrBuildToughnessReport('ct_tourist');
    const vs = compareReports(kreko, tourist);

    expect(vs.winner).toBe('A');
    expect(vs.scoreDiff).toBe(kreko.score - tourist.score);
    expect(vs.headline).toContain('@0xKreko');

    const demoShare = buildXShareIntent({
      report: kreko,
      tone: 'flex',
      siteUrl: 'https://fudssurvived.xyz',
    });
    expect(decodeURIComponent(demoShare)).not.toContain('?w=');

    const calibrated = await getOrBuildToughnessReport('my_handle', {
      activeWeeks: 42,
      redDayGrit: 85,
      longestStreakDays: 34,
      builderSignal: 80,
    });
    const calShare = buildXShareIntent({
      report: calibrated,
      tone: 'flex',
      siteUrl: 'https://fudssurvived.xyz',
    });
    expect(decodeURIComponent(calShare)).toContain('?w=42&r=85&s=34&b=80');

    const vsShare = buildVersusShareIntent(
      compareReports(calibrated, tourist),
      'https://fudssurvived.xyz'
    );
    expect(decodeURIComponent(vsShare)).toContain('/vs/my_handle/ct_tourist?w=42&r=85&s=34&b=80');
  });

  it('serves leaderboard and API routes accurately', async () => {
    const rows = getToughnessLeaderboard();
    expect(rows.length).toBeGreaterThanOrEqual(5);
    expect(rows[0].handle).toBe('0xKreko');
    expect(rows[0].score).toBeGreaterThan(rows[rows.length - 1].score);

    const dossierReq = new NextRequest(
      'http://localhost:3000/api/dossier/test_user?w=42&r=85&s=34&b=80'
    );
    const dossierRes = await getDossierRoute(dossierReq, {
      params: Promise.resolve({ handle: 'test_user' }),
    });
    const dossierJson = await dossierRes.json();
    expect(dossierJson.sourceMode).toBe('calibrated');
    expect(dossierJson.calibration).toEqual({
      activeWeeks: 42,
      redDayGrit: 85,
      longestStreakDays: 34,
      builderSignal: 80,
    });

    const lbRes = await getLeaderboardRoute();
    const lbJson = await lbRes.json();
    expect(Array.isArray(lbJson)).toBe(true);
    expect(lbJson.length).toBeGreaterThanOrEqual(5);
  });
});

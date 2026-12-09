import fs from 'node:fs';
import path from 'node:path';
import { FngPoint, RawPost } from '@/types/dossier';
import {
  CalibrationInput,
  LeaderboardRow,
  ToughnessReport,
} from '@/types/toughness';
import { classifyPostHeuristic, classifyPostsWithOptionalLLM } from './classifier';
import { buildFallbackFngHistory, getFngHistory, getFngMap } from './fng';
import { sanitizeHandle } from './share';
import {
  buildReportFromCalibration,
  buildReportFromPosts,
} from './toughness-engine';
import { fetchUserBearMarketPosts, hasLiveXApiKey } from './x-api';

interface CacheRecord {
  expiresAt: number;
  report: ToughnessReport;
}

const DEFAULT_TTL_HOURS = Number(process.env.CACHE_TTL_HOURS) || 24;
const TTL_MS = DEFAULT_TTL_HOURS * 60 * 60 * 1000;
const CACHE_DIR = path.join(process.cwd(), '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'toughness-reports.json');

const memoryStore = new Map<string, CacheRecord>();

export const FEATURED_DEMO_HANDLES = [
  '0xKreko',
  'trench_intern',
  'midcurve_dev',
  'ct_tourist',
  'ghosted_degen',
] as const;

function readDiskStore(): Record<string, CacheRecord> {
  try {
    if (!fs.existsSync(CACHE_FILE)) return {};
    const raw = fs.readFileSync(CACHE_FILE, 'utf8');
    return JSON.parse(raw) as Record<string, CacheRecord>;
  } catch {
    return {};
  }
}

function writeDiskStore(data: Record<string, CacheRecord>): void {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
    fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // Serverless / read-only filesystem: rely on in-memory store
  }
}

function getCachedLiveReport(handle: string): ToughnessReport | null {
  const key = handle.replace(/^@/, '').trim().toLowerCase();
  const now = Date.now();

  const mem = memoryStore.get(key);
  if (mem && mem.expiresAt > now) {
    return mem.report;
  }

  const disk = readDiskStore();
  const rec = disk[key];
  if (rec && rec.expiresAt > now) {
    memoryStore.set(key, rec);
    return rec.report;
  }

  return null;
}

function setCachedLiveReport(report: ToughnessReport): void {
  const key = report.handle.replace(/^@/, '').trim().toLowerCase();
  const record: CacheRecord = {
    expiresAt: Date.now() + TTL_MS,
    report,
  };
  memoryStore.set(key, record);

  const disk = readDiskStore();
  disk[key] = record;
  writeDiskStore(disk);
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildStarterCalibration(handle: string): CalibrationInput {
  const base = hashString(handle.toLowerCase());
  const h2 = hashString(`${handle.toLowerCase()}:red`);
  const h3 = hashString(`${handle.toLowerCase()}:streak`);
  const h4 = hashString(`${handle.toLowerCase()}:build`);

  return {
    activeWeeks: 14 + (base % 32), // 14-45
    redDayGrit: 35 + (h2 % 55), // 35-89
    longestStreakDays: 12 + (h3 % 58), // 12-69
    builderSignal: 35 + (h4 % 55), // 35-89
  };
}

/**
 * Generates deterministic 2026 bear posts on specific calendar weeks & F&G regimes
 * so featured demo archetypes are computed through the exact same Toughness Engine
 * as live X timelines (zero hardcoded score overrides).
 */
function generateCadencePosts(params: {
  prefix: string;
  fngPoints: FngPoint[];
  targetWeeks: number;
  targetRedDays: number;
  streakDays: number;
  streakStartIndex: number;
  buildPosts: number;
  fightPosts: number;
  copePosts: number;
  panicPosts: number;
  neutralPosts: number;
  pinnedPosts: RawPost[];
}): RawPost[] {
  const {
    prefix,
    fngPoints,
    targetWeeks,
    targetRedDays,
    streakDays,
    streakStartIndex,
    buildPosts,
    fightPosts,
    copePosts,
    panicPosts,
    neutralPosts,
    pinnedPosts,
  } = params;

  const selectedDates = new Set<string>(
    pinnedPosts.map((p) => p.createdAt.slice(0, 10))
  );

  // 1. Add streak dates (every 2 days keeps <=48h cadence, spanning streakDays)
  const streakEnd = Math.min(fngPoints.length - 1, streakStartIndex + streakDays);
  for (let idx = streakStartIndex; idx <= streakEnd; idx += 2) {
    selectedDates.add(fngPoints[idx].date);
  }
  // Ensure exact streak endpoint if odd
  if (streakEnd < fngPoints.length) {
    selectedDates.add(fngPoints[streakEnd].date);
  }

  // 2. Ensure targetRedDays (F&G < 30) are covered
  const fngMap = new Map(fngPoints.map((p) => [p.date, p.value]));
  const currentRedCount = () =>
    Array.from(selectedDates).filter((d) => (fngMap.get(d) ?? 50) < 30).length;

  const allRedDates = fngPoints.filter((p) => p.value < 30).map((p) => p.date);
  for (let i = 0; i < allRedDates.length && currentRedCount() < targetRedDays; i++) {
    // Spread picks evenly across the year
    const strideIdx = Math.floor((i * allRedDates.length) / Math.max(1, targetRedDays)) % allRedDates.length;
    selectedDates.add(allRedDates[strideIdx]);
  }
  for (const d of allRedDates) {
    if (currentRedCount() >= targetRedDays) break;
    selectedDates.add(d);
  }

  // 3. Ensure targetWeeks coverage using non-red days (>= 30 F&G) first so red-day count stays exact
  const toIsoWeek = (d: string) => {
    const [y, m, day] = d.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, day));
    const dayNum = dt.getUTCDay() || 7;
    dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    const w = Math.ceil(((dt.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    return `${dt.getUTCFullYear()}-W${String(w).padStart(2, '0')}`;
  };

  const weekBuckets = new Map<string, string>();
  for (const pt of fngPoints) {
    const wk = toIsoWeek(pt.date);
    if (!weekBuckets.has(wk) && pt.value >= 30) {
      weekBuckets.set(wk, pt.date);
    }
  }
  const weekCount = () => {
    const weeks = new Set<string>();
    for (const d of selectedDates) {
      weeks.add(toIsoWeek(d));
    }
    return weeks.size;
  };

  for (const candidate of weekBuckets.values()) {
    if (weekCount() >= targetWeeks) break;
    selectedDates.add(candidate);
  }

  // Build text pool matching requested classification mix
  const texts: string[] = [];
  const buildSnippets = [
    'gm. still shipping free mints and building tools through the chop.',
    'deployed v2 collab flow today while the timeline sleeps.',
    'still here accumulating and researching alpha for the dao.',
    'shipping new open source features every week of 2026.',
  ];
  const fightSnippets = [
    'ignore the fud, zoom out and look at real builders still shipping.',
    'weak hands shaken out again. buying fear always pays later.',
    'fake news debunked. survived worse drawdowns than this.',
  ];
  const copeSnippets = [
    'bottom is in right here, inhaling maximum copium.',
    'maybe next cycle we finally catch a break lol.',
    'in it for the tech until candles turn green again.',
  ];
  const panicSnippets = [
    'we are so cooked. liquidated and sold everything today.',
    'going to zero again, i quit looking at charts.',
  ];
  const neutralSnippets = [
    'checking market structure on a quiet tuesday.',
    'watching btc range while coffee cools down.',
  ];

  for (let i = 0; i < buildPosts; i++) texts.push(buildSnippets[i % buildSnippets.length]);
  for (let i = 0; i < fightPosts; i++) texts.push(fightSnippets[i % fightSnippets.length]);
  for (let i = 0; i < copePosts; i++) texts.push(copeSnippets[i % copeSnippets.length]);
  for (let i = 0; i < panicPosts; i++) texts.push(panicSnippets[i % panicSnippets.length]);
  for (let i = 0; i < neutralPosts; i++) texts.push(neutralSnippets[i % neutralSnippets.length]);

  const pinnedSet = new Set(pinnedPosts.map((p) => p.createdAt.slice(0, 10)));
  const extraDates = Array.from(selectedDates)
    .filter((d) => !pinnedSet.has(d))
    .sort();

  const generated: RawPost[] = extraDates.map((date, idx) => {
    const textIdx = Math.floor((idx * texts.length) / Math.max(1, extraDates.length));
    return {
      id: `${prefix}-cad-${idx}`,
      createdAt: `${date}T14:${String((idx * 7) % 60).padStart(2, '0')}:00Z`,
      text: texts[textIdx] || neutralSnippets[0],
      likes: 40 + ((idx * 17) % 140),
      retweets: 5 + ((idx * 3) % 24),
      replies: 6 + ((idx * 5) % 22),
      lang: 'en',
    };
  });

  return [...pinnedPosts, ...generated];
}

interface ArchetypeSpec {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  posts: RawPost[];
}

function buildArchetypeSpecs(fngPoints: FngPoint[]): Record<string, ArchetypeSpec> {
  const krekoPinned: RawPost[] = [
    {
      id: 'k-black-mon',
      createdAt: '2026-08-05T03:08:00Z',
      text: 'F&G AT 8. BLACK MONDAY NUKE. 2.8B LIQUIDATED. WE ARE ALL IN THE TRENCHES TOGETHER, GM 🪳',
      likes: 521,
      retweets: 112,
      replies: 89,
      lang: 'en',
    },
    {
      id: 'k-cex-rage',
      createdAt: '2026-02-25T03:51:00Z',
      text: 'OFFSHORE CEX WITHDRAWALS FROZEN AGAIN?? DELETE THE WHOLE EXCHANGE I AM BEGGING 😭🔥',
      likes: 412,
      retweets: 78,
      replies: 94,
      lang: 'en',
    },
    {
      id: 'k-rug-rage',
      createdAt: '2026-03-14T04:10:00Z',
      text: 'dev sold the launchpad lp and blamed a multisig bug 💀 absolute criminals. rigged garbage market!!',
      likes: 389,
      retweets: 64,
      replies: 71,
      lang: 'en',
    },
    {
      id: 'k-nft-build',
      createdAt: '2026-02-04T02:44:00Z',
      text: '"nft is dead" for the 14th time this year while we just closed 3 collab spots for mushokudao. ignore the fud',
      likes: 246,
      retweets: 41,
      replies: 38,
      lang: 'en',
    },
    {
      id: 'k-dec-build',
      createdAt: '2026-12-02T11:30:00Z',
      text: 'december tax-loss capitulation. survived 2026 trenches and still posting free mints 👀',
      likes: 284,
      retweets: 48,
      replies: 41,
      lang: 'en',
    },
  ];

  const internPinned: RawPost[] = [
    {
      id: 'ti-cex-rage',
      createdAt: '2026-02-26T04:15:00Z',
      text: 'if this cex freezes my $420 usdt i am literally moving to the woods!! wtf!!',
      likes: 145,
      retweets: 21,
      replies: 37,
      lang: 'en',
    },
    {
      id: 'ti-black-mon',
      createdAt: '2026-08-05T03:40:00Z',
      text: 'black monday nuke. bottom is in (3rd time saying this). gm 💀',
      likes: 164,
      retweets: 26,
      replies: 41,
      lang: 'en',
    },
    {
      id: 'ti-build',
      createdAt: '2026-02-07T14:00:00Z',
      text: 'gm. still shipping my testnet dashboard even if nobody is online.',
      likes: 88,
      retweets: 12,
      replies: 15,
      lang: 'en',
    },
  ];

  const midcurvePinned: RawPost[] = [
    {
      id: 'mc-chart',
      createdAt: '2026-05-06T02:30:00Z',
      text: 'stablecoin depeg to 0.91 while my macro thread says bottom is in. maybe next cycle 😭',
      likes: 94,
      retweets: 11,
      replies: 24,
      lang: 'en',
    },
    {
      id: 'mc-build',
      createdAt: '2026-04-09T15:00:00Z',
      text: 'shipped a clean wallet tracker v2 during sec subpoena week. ignore the fud.',
      likes: 112,
      retweets: 18,
      replies: 14,
      lang: 'en',
    },
    {
      id: 'mc-rage',
      createdAt: '2026-07-12T22:15:00Z',
      text: 'another bridge exploit on a sunday night. rigged garbage market!!',
      likes: 130,
      retweets: 19,
      replies: 31,
      lang: 'en',
    },
  ];

  const touristPinned: RawPost[] = [
    {
      id: 'ct-panic',
      createdAt: '2026-01-18T17:00:00Z',
      text: "btc dumping again, it's over. sold everything and taking a break.",
      likes: 14,
      retweets: 1,
      replies: 22,
      lang: 'en',
    },
    {
      id: 'ct-wendys',
      createdAt: '2026-06-15T14:00:00Z',
      text: 'applied to wendys today. dead chain, bored.',
      likes: 31,
      retweets: 5,
      replies: 16,
      lang: 'en',
    },
    {
      id: 'ct-back',
      createdAt: '2026-08-22T12:00:00Z',
      text: 'green candle today?? we are so back!!',
      likes: 48,
      retweets: 6,
      replies: 12,
      lang: 'en',
    },
  ];

  const ghostedPinned: RawPost[] = [
    {
      id: 'gd-quit',
      createdAt: '2026-01-15T18:00:00Z',
      text: "btc to 10k. it's over. logging off until 2028.",
      likes: 9,
      retweets: 0,
      replies: 6,
      lang: 'en',
    },
    {
      id: 'gd-grass',
      createdAt: '2026-06-18T11:00:00Z',
      text: 'touch grass season. sold everything.',
      likes: 12,
      retweets: 1,
      replies: 4,
      lang: 'en',
    },
  ];

  return {
    '0xkreko': {
      handle: '0xKreko',
      displayName: 'Kreko',
      avatarUrl: '/avatars/kreko.jpg',
      posts: generateCadencePosts({
        prefix: 'kreko',
        fngPoints,
        targetWeeks: 50, // 29/30 consistency
        targetRedDays: 40, // 24/25 redDayGrit
        streakDays: 82, // 23/25 streak
        streakStartIndex: 185,
        buildPosts: 36,
        fightPosts: 18,
        copePosts: 2,
        panicPosts: 0,
        neutralPosts: 4,
        pinnedPosts: krekoPinned,
      }),
    },
    trench_intern: {
      handle: 'trench_intern',
      displayName: 'trench intern',
      avatarUrl: null,
      posts: generateCadencePosts({
        prefix: 'intern',
        fngPoints,
        targetWeeks: 38, // 22/30 consistency
        targetRedDays: 33, // 20/25 redDayGrit
        streakDays: 61, // 17/25 streak
        streakStartIndex: 195,
        buildPosts: 14,
        fightPosts: 10,
        copePosts: 7,
        panicPosts: 2,
        neutralPosts: 4,
        pinnedPosts: internPinned,
      }),
    },
    midcurve_dev: {
      handle: 'midcurve_dev',
      displayName: 'midcurve dev',
      avatarUrl: null,
      posts: generateCadencePosts({
        prefix: 'midcurve',
        fngPoints,
        targetWeeks: 30, // 17/30 consistency
        targetRedDays: 23, // 14/25 redDayGrit
        streakDays: 43, // 12/25 streak
        streakStartIndex: 140,
        buildPosts: 10,
        fightPosts: 6,
        copePosts: 8,
        panicPosts: 3,
        neutralPosts: 5,
        pinnedPosts: midcurvePinned,
      }),
    },
    ct_tourist: {
      handle: 'ct_tourist',
      displayName: 'CT Tourist',
      avatarUrl: null,
      posts: generateCadencePosts({
        prefix: 'tourist',
        fngPoints,
        targetWeeks: 16, // 9/30 consistency
        targetRedDays: 15, // 9/25 redDayGrit
        streakDays: 21, // 6/25 streak
        streakStartIndex: 120,
        buildPosts: 3,
        fightPosts: 2,
        copePosts: 10,
        panicPosts: 6,
        neutralPosts: 4,
        pinnedPosts: touristPinned,
      }),
    },
    ghosted_degen: {
      handle: 'ghosted_degen',
      displayName: 'ghosted degen',
      avatarUrl: null,
      posts: generateCadencePosts({
        prefix: 'ghosted',
        fngPoints,
        targetWeeks: 10, // 6/30 consistency
        targetRedDays: 7, // 4/25 redDayGrit
        streakDays: 9, // 3/25 streak
        streakStartIndex: 125,
        buildPosts: 0,
        fightPosts: 0,
        copePosts: 3,
        panicPosts: 5,
        neutralPosts: 1,
        pinnedPosts: ghostedPinned,
      }),
    },
  };
}

let cachedArchetypes: Record<string, ToughnessReport> | null = null;

function getFeaturedArchetypeReports(): Record<string, ToughnessReport> {
  if (cachedArchetypes) return cachedArchetypes;

  const fngPoints = buildFallbackFngHistory();
  const fngMap = getFngMap(fngPoints);
  const specs = buildArchetypeSpecs(fngPoints);

  const built: Record<string, ToughnessReport> = {};
  for (const [key, spec] of Object.entries(specs)) {
    const classified = spec.posts.map((p) => classifyPostHeuristic(p, fngMap));
    const report = buildReportFromPosts({
      handle: spec.handle,
      displayName: spec.displayName,
      avatarUrl: spec.avatarUrl,
      posts: classified,
      fngPoints,
      sourceMode: 'demo_archetype',
      sourceLabel: 'SAMPLE ARCHETYPE',
    });
    built[key] = {
      ...report,
      sourceExplanation: `Sample archetype modeled on @${spec.handle} (${report.postsAnalyzed} 2026 sample posts across ${report.activeBearWeeks}/52 weeks) -> ${report.score}/100 (${report.bullProjection.multiplierLabel} bull curve). Adjust the 4 sliders below or connect X_BEARER_TOKEN for live data.`,
    };
  }

  cachedArchetypes = built;
  return built;
}

function resolveAvatarForHandle(cleanHandle: string): string | null {
  const lower = cleanHandle.toLowerCase();
  if (lower === '0xkreko' || lower === 'kreko') {
    return '/avatars/kreko.jpg';
  }
  return null;
}

export async function getOrBuildToughnessReport(
  rawHandle: string,
  calibration?: CalibrationInput | null
): Promise<ToughnessReport> {
  const sanitized = sanitizeHandle(rawHandle) || '0xKreko';
  const lower = sanitized.toLowerCase();
  const canonicalHandle = lower === 'kreko' ? '0xKreko' : sanitized;

  // 1. Explicit self-calibration always takes precedence (instant & shareable)
  if (calibration) {
    return buildReportFromCalibration(
      canonicalHandle,
      calibration,
      resolveAvatarForHandle(canonicalHandle)
    );
  }

  // 2. Live X API pipeline when bearer token is configured
  if (hasLiveXApiKey()) {
    const cached = getCachedLiveReport(canonicalHandle);
    if (cached) return cached;

    const [{ points: fngPoints }, xResult] = await Promise.all([
      getFngHistory(),
      fetchUserBearMarketPosts(canonicalHandle),
    ]);

    if (xResult.status === 'protected' && xResult.user) {
      const protectedReport = buildReportFromPosts({
        handle: xResult.user.username,
        displayName: xResult.user.name,
        avatarUrl: xResult.user.profileImageUrl,
        posts: [],
        fngPoints,
        sourceMode: 'protected',
        sourceLabel: 'LIVE X // PROTECTED ACCOUNT',
        sourceExplanation:
          xResult.errorMessage ||
          `@${xResult.user.username} has protected posts on X — we never fabricate stats. Use the 4 habit sliders below to calibrate your score.`,
      });
      setCachedLiveReport(protectedReport);
      return protectedReport;
    }

    if (xResult.status !== 'ok' || !xResult.user) {
      return buildReportFromPosts({
        handle: canonicalHandle,
        displayName: `@${canonicalHandle}`,
        avatarUrl: null,
        posts: [],
        fngPoints,
        sourceMode: 'no_posts',
        sourceLabel: 'LIVE X // NO DATA AVAILABLE',
        sourceExplanation:
          xResult.errorMessage ||
          `Could not fetch public 2026 posts for @${canonicalHandle}. Use the 4 habit sliders below to self-calibrate.`,
      });
    }

    const fngMap = getFngMap(fngPoints);
    const classified = await classifyPostsWithOptionalLLM(xResult.posts, fngMap);
    const liveReport = buildReportFromPosts({
      handle: xResult.user.username,
      displayName: xResult.user.name,
      avatarUrl: xResult.user.profileImageUrl,
      posts: classified,
      fngPoints,
      sourceMode: classified.length === 0 ? 'no_posts' : 'live_x',
    });

    setCachedLiveReport(liveReport);
    return liveReport;
  }

  // 3. Featured demo archetypes (no X API key)
  const archetypes = getFeaturedArchetypeReports();
  const archetypeKey = lower === 'kreko' ? '0xkreko' : lower;
  if (archetypes[archetypeKey]) {
    return archetypes[archetypeKey];
  }

  // 4. Arbitrary handle without X API key or calibration -> deterministic starter preview
  const starterCal = buildStarterCalibration(canonicalHandle);
  const starterReport = buildReportFromCalibration(
    canonicalHandle,
    starterCal,
    null
  );

  return {
    ...starterReport,
    sourceMode: 'demo_archetype',
    sourceLabel: 'SAMPLE PREVIEW — TUNE UR REAL HABITS BELOW',
    sourceExplanation: `Starter preview for @${canonicalHandle} (no live X API key connected). Adjust the 4 bear-habit sliders below to calculate your real Toughness Score & Bull Payoff in 3 seconds.`,
    calibration: starterCal,
  };
}

export function getToughnessLeaderboard(): LeaderboardRow[] {
  const combined = new Map<string, ToughnessReport>();

  // 1. Seed featured demo archetypes
  const archetypes = getFeaturedArchetypeReports();
  for (const [key, report] of Object.entries(archetypes)) {
    combined.set(key, report);
  }

  // 2. Overlay any cached live X reports (excluding empty/protected)
  const disk = readDiskStore();
  for (const [key, rec] of Object.entries(disk)) {
    if (rec.report.sourceMode === 'live_x' && rec.report.postsAnalyzed > 0) {
      combined.set(key, rec.report);
    }
  }
  for (const [key, rec] of memoryStore.entries()) {
    if (rec.report.sourceMode === 'live_x' && rec.report.postsAnalyzed > 0) {
      combined.set(key, rec.report);
    }
  }

  return Array.from(combined.values())
    .map(
      (r): LeaderboardRow => ({
        handle: r.handle,
        displayName: r.displayName,
        avatarUrl: r.avatarUrl,
        score: r.score,
        tierName: r.tierName,
        artPath: r.artPath,
        multiplierLabel: r.bullProjection.multiplierLabel,
        activeBearWeeks: r.activeBearWeeks,
        sourceMode: r.sourceMode,
      })
    )
    .sort(
      (a, b) =>
        b.score - a.score || b.activeBearWeeks - a.activeBearWeeks
    );
}

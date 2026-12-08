import {
  BadgeTier,
  ClassifiedPost,
  Dossier,
  FngPoint,
  FudCategory,
  FudCategoryCount,
  RageExhibit,
  ReactionCounts,
  ScoreBreakdown,
  SecretBadge,
  TimelinePoint,
  TopFudSurvived,
  VersusResult,
} from '@/types/dossier';
import { FUD_EVENTS } from './classifier';

export const FUD_CATEGORY_LABELS: Record<FudCategory, string> = {
  nft_is_dead: '"nft is dead"',
  exchange_insolvency: 'exchange insolvency',
  rug_exit_scam: 'rug / exit scam',
  btc_to_10k: '"btc to 10k"',
  regulation_crackdown: 'regulation crackdown',
  stablecoin_depeg: 'stablecoin depeg',
};

export function getBadgeForScore(score: number): {
  badge: BadgeTier;
  emoji: string;
  level: 1 | 2 | 3 | 4 | 5;
  rarityPct: number;
} {
  if (score >= 82) {
    return { badge: 'DIAMOND COCKROACH', emoji: '🪳', level: 5, rarityPct: 3.2 };
  }
  if (score >= 65) {
    return { badge: 'TRENCH VETERAN', emoji: '🪖', level: 4, rarityPct: 14.8 };
  }
  if (score >= 45) {
    return { badge: 'PART-TIME BELIEVER', emoji: '🕯️', level: 3, rarityPct: 31.5 };
  }
  if (score >= 22) {
    return { badge: 'BULL MARKET TOURIST', emoji: '🧳', level: 2, rarityPct: 34.0 };
  }
  return { badge: 'GHOSTED CT', emoji: '👻', level: 1, rarityPct: 16.5 };
}

function computeLongestFearStreak(posts: ClassifiedPost[], fngMap: Map<string, number>): number {
  const fearDaysPosted = new Set<string>();
  for (const p of posts) {
    const day = p.createdAt.slice(0, 10);
    const fng = fngMap.get(day) ?? p.fngOnDay;
    if (fng < 40) {
      fearDaysPosted.add(day);
    }
  }
  if (fearDaysPosted.size === 0) return 0;

  const sorted = Array.from(fearDaysPosted).sort();
  let best = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T00:00:00Z`).getTime();
    const curr = new Date(`${sorted[i]}T00:00:00Z`).getTime();
    const diffDays = Math.round((curr - prev) / 86400000);
    // Allow 1-day gap between fear-window posts to reflect real CT posting cadence,
    // or consecutive days for strict streaks. Strict consecutive days here:
    if (diffDays === 1) {
      current++;
      if (current > best) best = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return best;
}

function buildRageTag(post: ClassifiedPost): string {
  const hour = new Date(post.createdAt).getUTCHours();
  if (post.replies > post.likes && post.replies >= 5) return 'RATIO MAGNET';
  if (hour >= 1 && hour <= 5) return '3AM MELTDOWN';
  const letters = post.text.replace(/[^a-zA-Z]/g, '');
  const uppers = letters.replace(/[^A-Z]/g, '').length;
  if (letters.length >= 10 && uppers / letters.length > 0.5) return 'CAPSLOCK CRASH';
  if (post.fngOnDay <= 14) return 'EXTREME FEAR CRASHOUT';
  return 'UNHINGED RECEIPT';
}

function computeSecretBadges(posts: ClassifiedPost[]): SecretBadge[] {
  const badges: SecretBadge[] = [];

  // 1. GM WARRIOR: posted "gm" at least 3 times during extreme fear (F&G <= 20)
  const gmExtreme = posts.filter(
    (p) => /\bgm\b/i.test(p.text) && p.fngOnDay <= 20
  );
  if (gmExtreme.length >= 3) {
    badges.push({
      id: 'gm-warrior',
      label: 'GM WARRIOR',
      icon: '☀️',
      description: `posted "gm" ${gmExtreme.length}x while F&G was under 20`,
      rarityPct: 6.4,
    });
  }

  // 2. BOTTOM CALLER: called "bottom" 2+ times during fear
  const bottomCalls = posts.filter(
    (p) => /\bbottom\b/i.test(p.text) && p.fngOnDay < 35
  );
  if (bottomCalls.length >= 2) {
    badges.push({
      id: 'bottom-caller',
      label: 'BOTTOM CALLER',
      icon: '📉',
      description: `called "bottom is in" ${bottomCalls.length}x during red candles`,
      rarityPct: 11.2,
    });
  }

  // 3. NIGHT SHIFT DEGEN: posted 3+ times between 01:00-05:00 UTC during fear
  const nightPosts = posts.filter((p) => {
    const h = new Date(p.createdAt).getUTCHours();
    return h >= 1 && h <= 5 && p.fngOnDay < 40;
  });
  if (nightPosts.length >= 3) {
    badges.push({
      id: 'night-shift',
      label: 'NIGHT SHIFT DEGEN',
      icon: '🦉',
      description: `${nightPosts.length} crash posts between 1–5am utc`,
      rarityPct: 9.1,
    });
  }

  // 4. RATIO MAGNET: at least one post with more replies than likes during fear
  const ratioPost = posts.find((p) => p.replies > p.likes && p.replies >= 8 && p.fngOnDay < 40);
  if (ratioPost) {
    badges.push({
      id: 'ratio-magnet',
      label: 'RATIO MAGNET',
      icon: '🎯',
      description: 'survived a fear-day ratio without deleting',
      rarityPct: 7.8,
    });
  }

  return badges.slice(0, 3);
}

function generateVerdicts(params: {
  handle: string;
  fudsSurvived: number;
  score: number;
  badge: BadgeTier;
  reactions: ReactionCounts;
  topCategory: FudCategory | null;
  postsAnalyzed: number;
}): {
  verdictFlex: string;
  verdictRoast: string;
  punchlineFlex: string;
  punchlineRoast: string;
} {
  const { fudsSurvived, score, reactions, topCategory, postsAnalyzed } = params;

  if (postsAnalyzed === 0) {
    return {
      verdictFlex: 'zero bear market posts on record. either zen monk or touched grass.',
      verdictRoast: 'deleted the timeline or hid in a bunker all 2026 😭',
      punchlineFlex: '0 posts logged. clean slate for the next cycle.',
      punchlineRoast: 'no evidence found. suspiciously quiet during red candles 💀',
    };
  }

  const topCatText = topCategory ? FUD_CATEGORY_LABELS[topCategory] : 'timeline fud';

  if (score >= 82) {
    return {
      verdictFlex: `unbreakable trench cockroach. ate ${fudsSurvived} fud waves and kept shipping.`,
      verdictRoast: `refused to log off through ${fudsSurvived} crashes. portfolio bruised, screen time undefeated 💀`,
      punchlineFlex: `${fudsSurvived} fud waves. still posting free mints.`,
      punchlineRoast: `${fudsSurvived} fud waves survived. zero grass touched all year 😭`,
    };
  }
  if (score >= 65) {
    return {
      verdictFlex: `battle-tested through ${topCatText} and never vanished from the timeline.`,
      verdictRoast: `fought ${reactions.fuddedBack} fudders online instead of closing the chart 👀`,
      punchlineFlex: `${fudsSurvived} fud waves cleared. trench veteran certified.`,
      punchlineRoast: `${fudsSurvived} fuds survived, ${reactions.panicPosted} mild crashouts logged 💀`,
    };
  }
  if (score >= 45) {
    return {
      verdictFlex: `stayed in the trenches when it mattered, dipped only during peak chop.`,
      verdictRoast: `part-time believer. showed up for bounces, muted notifications on nukes 😭`,
      punchlineFlex: `${fudsSurvived} fud waves weathered. still standing.`,
      punchlineRoast: `survived ${fudsSurvived} fuds mostly by refusing to open the portfolio 💀`,
    };
  }
  if (score >= 22) {
    return {
      verdictFlex: `spotted the bear market, protected peace, lived to trade another day.`,
      verdictRoast: `bull market tourist detected. only logged in when green candles appeared 😭`,
      punchlineFlex: `${fudsSurvived} fuds clocked. resting for the next bull.`,
      punchlineRoast: `${fudsSurvived} fuds survived. mcdonalds apron still warm 💀`,
    };
  }
  return {
    verdictFlex: `master of silence. avoided the noise and saved mental health.`,
    verdictRoast: `ghosted ct the second btc lost support. witness protection program 💀`,
    punchlineFlex: `${fudsSurvived} fuds logged. low stress, high peace.`,
    punchlineRoast: `went missing in action during 2026. welcome back tourist 😭`,
  };
}

export function buildDossierFromPosts(params: {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  posts: ClassifiedPost[];
  fngPoints: FngPoint[];
  isDemo: boolean;
  dataStatus?: Dossier['dataStatus'];
  dataNotice?: string;
}): Dossier {
  const { handle, displayName, avatarUrl, posts, fngPoints, isDemo } = params;
  const fngMap = new Map(fngPoints.map((p) => [p.date, p.value]));

  // Identify worst day in F&G history (lowest F&G)
  let worstDay = { date: '2026-08-05', fng: 8 };
  for (const pt of fngPoints) {
    if (pt.value < worstDay.fng) {
      worstDay = { date: pt.date, fng: pt.value };
    }
  }

  const fearDaysInWindow = fngPoints.filter((p) => p.value < 40);
  const postedDays = new Set(posts.map((p) => p.createdAt.slice(0, 10)));
  const fearDaysPosted = new Set(
    posts
      .filter((p) => (fngMap.get(p.createdAt.slice(0, 10)) ?? p.fngOnDay) < 40)
      .map((p) => p.createdAt.slice(0, 10))
  );

  // 1. Consistency (max 30): share of fear days posted (scaled so posting on ~35% of all fear days hits full 30)
  const fearDayDenom = Math.max(1, Math.min(fearDaysInWindow.length, 90));
  const consistencyRatio = Math.min(1, fearDaysPosted.size / (fearDayDenom * 0.45));
  const consistency = posts.length === 0 ? 0 : Math.round(consistencyRatio * 30);

  // 2. Longest fear streak (max 25): 14+ consecutive fear days hits max 25
  const longestFearStreakDays = computeLongestFearStreak(posts, fngMap);
  const streak = Math.min(25, Math.round((longestFearStreakDays / 12) * 25));

  // 3. Engagement during fear vs baseline (max 20)
  const fearPosts = posts.filter((p) => p.fngOnDay < 40);
  const normalPosts = posts.filter((p) => p.fngOnDay >= 40);
  const avgEng = (arr: ClassifiedPost[]) =>
    arr.length === 0
      ? 0
      : arr.reduce((sum, p) => sum + p.likes + p.retweets * 2 + p.replies * 1.5, 0) / arr.length;
  const fearEng = avgEng(fearPosts);
  const baseEng = avgEng(normalPosts) || fearEng || 1;
  const engRatio = fearPosts.length === 0 ? 0 : Math.min(1.5, fearEng / baseEng);
  const engagement = posts.length === 0 ? 0 : Math.min(20, Math.round((engRatio / 1.15) * 20));

  // 4. Build vs Cope/Panic ratio (max 15)
  const buildAndFight = posts.filter(
    (p) => p.classification === 'build' || p.classification === 'fud_fighting'
  ).length;
  const copeAndPanic = posts.filter(
    (p) => p.classification === 'cope' || p.classification === 'panic' || p.classification === 'fud_spreading'
  ).length;
  const ratioTotal = buildAndFight + copeAndPanic;
  const buildVsCope =
    posts.length === 0
      ? 0
      : ratioTotal === 0
        ? 8
        : Math.round((buildAndFight / ratioTotal) * 15);

  // 5. Worst-day bonus (max 10): posted within +/- 1 day of lowest F&G day
  const worstDayTime = new Date(`${worstDay.date}T00:00:00Z`).getTime();
  const postedOnWorstDay = Array.from(postedDays).some((d) => {
    const t = new Date(`${d}T00:00:00Z`).getTime();
    return Math.abs(t - worstDayTime) <= 86400000;
  });
  const worstDayBonus = postedOnWorstDay ? 10 : 0;

  const totalScore = Math.max(
    0,
    Math.min(100, consistency + streak + engagement + buildVsCope + worstDayBonus)
  );
  const badgeInfo = getBadgeForScore(totalScore);

  // Category counts (FUD LOG)
  const categoryMap = new Map<FudCategory, number>();
  for (const cat of Object.keys(FUD_CATEGORY_LABELS) as FudCategory[]) {
    categoryMap.set(cat, 0);
  }
  for (const p of posts) {
    for (const cat of p.matchedCategories) {
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
    }
  }
  const fudLog: FudCategoryCount[] = Array.from(categoryMap.entries())
    .filter(([, count]) => count > 0)
    .map(([category, count]) => ({
      category,
      label: FUD_CATEGORY_LABELS[category],
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const totalFudHits = fudLog.reduce((s, x) => s + x.count, 0);
  const fudsSurvived = totalFudHits > 0 ? totalFudHits : fearDaysPosted.size;

  // Top FUDs survived (ranked by event severity + user post count)
  const eventPostsMap = new Map<string, ClassifiedPost[]>();
  for (const p of posts) {
    for (const evId of p.matchedEventIds) {
      const list = eventPostsMap.get(evId) || [];
      list.push(p);
      eventPostsMap.set(evId, list);
    }
  }

  const topFuds: TopFudSurvived[] = FUD_EVENTS.filter((ev) => eventPostsMap.has(ev.id))
    .map((ev) => {
      const evPosts = eventPostsMap.get(ev.id)!;
      const counts = {
        fight: evPosts.filter((p) => p.classification === 'fud_fighting').length,
        build: evPosts.filter((p) => p.classification === 'build').length,
        panic: evPosts.filter((p) => p.classification === 'panic' || p.classification === 'rage').length,
        cope: evPosts.filter((p) => p.classification === 'cope').length,
      };
      let reaction: TopFudSurvived['reaction'] = 'LURKED THROUGH';
      if (counts.fight >= counts.build && counts.fight > 0) reaction = 'FUDDED BACK';
      else if (counts.build > 0) reaction = 'IGNORED & BUILT';
      else if (counts.panic > 0) reaction = 'PANIC POSTED';
      else if (counts.cope > 0) reaction = 'COPIUM OVERDOSE';

      return {
        eventId: ev.id,
        title: ev.title,
        shortLabel: ev.shortLabel,
        category: ev.category,
        date: ev.startDate,
        fngLow: ev.fngLow,
        reaction,
        postCount: evPosts.length,
        _rank: ev.severity * 10 + evPosts.length * 3 + (25 - ev.fngLow),
      };
    })
    .sort((a, b) => b._rank - a._rank)
    .slice(0, 3)
    .map(({ _rank: _unused, ...rest }) => {
      void _unused;
      return rest;
    });

  // Reactions strip
  const reactions: ReactionCounts = {
    fuddedBack: posts.filter((p) => p.classification === 'fud_fighting').length,
    ignoredAndBuilt: posts.filter((p) => p.classification === 'build').length,
    panicPosted: posts.filter(
      (p) => p.classification === 'panic' || p.classification === 'rage' || p.classification === 'cope'
    ).length,
  };

  // Safe Rage Exhibits (ranked by emotionIntensity + engagement)
  const rageExhibits: RageExhibit[] = posts
    .filter((p) => p.safeToFeature && p.text.trim().length >= 12)
    .map((p) => {
      const eng = p.likes + p.replies * 2 + p.retweets * 2;
      const engBoost = Math.min(35, Math.round(Math.log10(eng + 1) * 14));
      const classBoost =
        p.classification === 'rage'
          ? 25
          : p.classification === 'panic'
            ? 16
            : p.classification === 'cope'
              ? 8
              : 0;
      const intensityScore = Math.min(100, Math.round(p.emotionIntensity * 0.65 + engBoost + classBoost));
      return {
        id: p.id,
        text: p.text.trim().slice(0, 200),
        date: p.createdAt.slice(0, 10),
        fngOnDay: p.fngOnDay,
        likes: p.likes,
        replies: p.replies,
        retweets: p.retweets,
        intensityScore,
        tag: buildRageTag(p),
      };
    })
    .sort((a, b) => b.intensityScore - a.intensityScore)
    .slice(0, 4);

  // Secret easter-egg badges
  const secretBadges = computeSecretBadges(posts);

  // Verdicts
  const verdicts = generateVerdicts({
    handle,
    fudsSurvived,
    score: totalScore,
    badge: badgeInfo.badge,
    reactions,
    topCategory: fudLog[0]?.category ?? null,
    postsAnalyzed: posts.length,
  });

  // Build weekly survival timeline (sampled ~24 points across 2026 for clean mobile SVG chart)
  const postsByDate = new Map<string, number>();
  for (const p of posts) {
    const d = p.createdAt.slice(0, 10);
    postsByDate.set(d, (postsByDate.get(d) || 0) + 1);
  }
  const eventByDate = new Map<string, string>();
  for (const ev of FUD_EVENTS) {
    eventByDate.set(ev.startDate, ev.shortLabel);
  }

  const timeline: TimelinePoint[] = [];
  const step = Math.max(1, Math.floor(fngPoints.length / 28));
  for (let i = 0; i < fngPoints.length; i += step) {
    const slice = fngPoints.slice(i, i + step);
    const minPt = slice.reduce((min, cur) => (cur.value < min.value ? cur : min), slice[0]);
    const postSum = slice.reduce((sum, cur) => sum + (postsByDate.get(cur.date) || 0), 0);
    const evLabel = slice.map((s) => eventByDate.get(s.date)).find(Boolean);
    timeline.push({
      date: minPt.date,
      fng: minPt.value,
      posts: postSum,
      eventLabel: evLabel,
    });
  }

  // Non-English detection notice (honest UX)
  const nonEnPosts = posts.filter((p) => p.lang && p.lang !== 'en' && p.lang !== 'und').length;
  let dataStatus: Dossier['dataStatus'] =
    params.dataStatus ?? (isDemo ? 'demo' : posts.length === 0 ? 'no_posts' : 'live');
  let dataNotice = params.dataNotice;

  if (!dataNotice && posts.length > 0 && nonEnPosts / posts.length > 0.5) {
    dataStatus = 'non_english_heavy';
    dataNotice = 'mostly non-english posts detected — keyword FUD matching may undercount local slang.';
  } else if (!dataNotice && posts.length === 0) {
    dataStatus = 'no_posts';
    dataNotice = '0 public bear-market posts found — either u touched grass or deleted the evidence.';
  }

  const breakdown: ScoreBreakdown = {
    consistency,
    streak,
    engagement,
    buildVsCope,
    worstDayBonus,
    total: totalScore,
  };

  return {
    handle: handle.replace(/^@/, ''),
    displayName,
    avatarUrl,
    isDemo,
    dataStatus,
    dataNotice,
    analyzedAt: new Date().toISOString(),
    postsAnalyzed: posts.length,
    bearWindowLabel: 'JAN–DEC 2026 BEAR TRENCHES',
    fudsSurvived,
    score: totalScore,
    level: badgeInfo.level,
    badge: badgeInfo.badge,
    badgeEmoji: badgeInfo.emoji,
    rarityPct: badgeInfo.rarityPct,
    longestFearStreakDays,
    worstDaySurvived: {
      date: worstDay.date,
      fng: worstDay.fng,
      posted: postedOnWorstDay,
    },
    breakdown,
    fudLog,
    topFuds,
    reactions,
    rageExhibits,
    secretBadges,
    ...verdicts,
    timeline,
  };
}

export function compareDossiers(userA: Dossier, userB: Dossier): VersusResult {
  const diff = userA.score - userB.score;
  const margin = Math.abs(diff);
  if (diff > 0) {
    return {
      userA,
      userB,
      winner: 'A',
      margin,
      headline: `@${userA.handle} mogged @${userB.handle} by +${margin} pts 💀`,
      subline: `${userA.fudsSurvived} fuds survived vs ${userB.fudsSurvived}. trench diff is real.`,
    };
  }
  if (diff < 0) {
    return {
      userA,
      userB,
      winner: 'B',
      margin,
      headline: `@${userB.handle} mogged @${userA.handle} by +${margin} pts 💀`,
      subline: `${userB.fudsSurvived} fuds survived vs ${userA.fudsSurvived}. time to lock back in.`,
    };
  }
  return {
    userA,
    userB,
    winner: 'TIE',
    margin: 0,
    headline: `@${userA.handle} & @${userB.handle} deadlocked at ${userA.score}/100 👀`,
    subline: `both survived the same trenches. trauma bonded forever.`,
  };
}

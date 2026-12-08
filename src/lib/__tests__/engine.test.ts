import { describe, expect, it } from 'vitest';
import {
  classifyPostHeuristic,
  isPostSafeToFeature,
  matchEventsForPost,
} from '../classifier';
import { buildFallbackFngHistory, getFngMap } from '../fng';
import { buildDossierFromPosts, compareDossiers, getBadgeForScore } from '../scoring';
import { getDemoDossier } from '../demo-data';
import { buildVersusShareIntent, buildXShareIntent, sanitizeHandle } from '../share';

describe('Safety filter & Post Classifier', () => {
  const fngPoints = buildFallbackFngHistory();
  const fngMap = getFngMap(fngPoints);

  it('blocks slurs and harassment from rage exhibits', () => {
    expect(isPostSafeToFeature('go kys right now')).toBe(false);
    expect(isPostSafeToFeature('we should dox the dev')).toBe(false);
    expect(isPostSafeToFeature('DELETE THE WHOLE EXCHANGE I AM BEGGING 😭')).toBe(true);
  });

  it('classifies build, rage, panic, and fud_fighting posts accurately', () => {
    const buildPost = classifyPostHeuristic(
      {
        id: '1',
        createdAt: '2026-02-06T12:00:00Z',
        text: 'gm. still shipping free mints and building for the dao',
        likes: 100,
        retweets: 10,
        replies: 12,
      },
      fngMap
    );
    expect(buildPost.classification).toBe('build');

    const ragePost = classifyPostHeuristic(
      {
        id: '2',
        createdAt: '2026-03-14T03:00:00Z',
        text: 'DEV SOLD THE LP!! RIGGED CABAL GARBAGE SCAM!!',
        likes: 200,
        retweets: 30,
        replies: 45,
      },
      fngMap
    );
    expect(ragePost.classification).toBe('rage');
    expect(ragePost.emotionIntensity).toBeGreaterThanOrEqual(70);

    const panicPost = classifyPostHeuristic(
      {
        id: '3',
        createdAt: '2026-08-05T03:00:00Z',
        text: "it's over. liquidated and sold everything. leaving crypto.",
        likes: 12,
        retweets: 1,
        replies: 15,
      },
      fngMap
    );
    expect(panicPost.classification).toBe('panic');
  });

  it('matches posts to dated 2026 FUD events and categories', () => {
    const match = matchEventsForPost(
      'stablecoin depeg to 0.91 giving me luna flashbacks',
      '2026-05-06T02:00:00Z'
    );
    expect(match.eventIds).toContain('may-2026-algo-stable-wobble');
    expect(match.categories).toContain('stablecoin_depeg');
  });
});

describe('Survivor Scoring & Edge Cases', () => {
  const fngPoints = buildFallbackFngHistory();

  it('scores @0xKreko demo dossier as a high-tier survivor with rage exhibits and badges', () => {
    const kreko = getDemoDossier('0xKreko');
    expect(kreko.isDemo).toBe(true);
    expect(kreko.fudsSurvived).toBeGreaterThanOrEqual(30);
    expect(kreko.score).toBeGreaterThanOrEqual(82);
    expect(kreko.badge).toBe('DIAMOND COCKROACH');
    expect(kreko.topFuds.length).toBeGreaterThanOrEqual(3);
    expect(kreko.rageExhibits.length).toBeGreaterThanOrEqual(2);
    expect(kreko.secretBadges.length).toBeGreaterThanOrEqual(1);
    expect(kreko.worstDaySurvived.posted).toBe(true);
  });

  it('never fabricates stats for zero-post accounts', () => {
    const empty = buildDossierFromPosts({
      handle: 'zero_posts',
      displayName: 'Zen Monk',
      avatarUrl: null,
      posts: [],
      fngPoints,
      isDemo: false,
    });
    expect(empty.postsAnalyzed).toBe(0);
    expect(empty.score).toBe(0);
    expect(empty.fudsSurvived).toBe(0);
    expect(empty.rageExhibits).toHaveLength(0);
    expect(empty.dataStatus).toBe('no_posts');
    expect(empty.dataNotice).toBeTruthy();
  });

  it('flags non-English heavy timelines honestly', () => {
    const jp = getDemoDossier('non_english_ct');
    expect(jp.dataStatus).toBe('non_english_heavy');
    expect(jp.dataNotice?.toLowerCase()).toContain('non-english');
  });

  it('maps score tiers to badges consistently', () => {
    expect(getBadgeForScore(95).badge).toBe('DIAMOND COCKROACH');
    expect(getBadgeForScore(72).badge).toBe('TRENCH VETERAN');
    expect(getBadgeForScore(50).badge).toBe('PART-TIME BELIEVER');
    expect(getBadgeForScore(30).badge).toBe('BULL MARKET TOURIST');
    expect(getBadgeForScore(10).badge).toBe('GHOSTED CT');
  });

  it('compares two dossiers in Versus mode accurately', () => {
    const kreko = getDemoDossier('0xKreko');
    const tourist = getDemoDossier('ct_tourist');
    const vs = compareDossiers(kreko, tourist);
    expect(vs.winner).toBe('A');
    expect(vs.margin).toBe(kreko.score - tourist.score);
    expect(vs.headline).toContain('@0xKreko');
  });
});

describe('Share URLs & Sanitization', () => {
  it('sanitizes handles safely', () => {
    expect(sanitizeHandle('  @@0xKreko!! ')).toBe('0xKreko');
    expect(sanitizeHandle('user/../../etc')).toBe('useretc');
  });

  it('builds valid X share intents for flex, roast, mutual callout, and versus', () => {
    const kreko = getDemoDossier('0xKreko');
    const tourist = getDemoDossier('ct_tourist');

    const flexUrl = buildXShareIntent({ dossier: kreko, tone: 'flex', siteUrl: 'https://fudssurvived.xyz' });
    expect(flexUrl).toContain('https://x.com/intent/post?text=');
    expect(flexUrl).toContain('fudssurvived.xyz');

    const calloutUrl = buildXShareIntent({
      dossier: kreko,
      tone: 'flex',
      challengeMutual: '@ct_tourist',
      siteUrl: 'https://fudssurvived.xyz',
    });
    expect(decodeURIComponent(calloutUrl)).toContain('@ct_tourist');
    expect(decodeURIComponent(calloutUrl)).toContain('/vs/0xKreko/ct_tourist');

    const vsUrl = buildVersusShareIntent(compareDossiers(kreko, tourist), 'https://fudssurvived.xyz');
    expect(decodeURIComponent(vsUrl)).toContain('/vs/0xKreko/ct_tourist');
  });
});

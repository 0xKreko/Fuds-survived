import { Dossier, RawPost } from '@/types/dossier';
import { classifyPostHeuristic } from './classifier';
import { buildFallbackFngHistory } from './fng';
import { buildDossierFromPosts } from './scoring';

const KREKO_POSTS: RawPost[] = [
  { id: 'k1', createdAt: '2026-01-16T03:12:00Z', text: 'gm. etf outflows again and everyone screaming btc to 10k. still shipping free mints for the dao 👀', likes: 184, retweets: 24, replies: 31 },
  { id: 'k2', createdAt: '2026-02-04T02:44:00Z', text: '"nft is dead" for the 14th time this year while we just closed 3 collab spots for mushokudao. ignore the fud', likes: 246, retweets: 41, replies: 38 },
  { id: 'k3', createdAt: '2026-02-05T14:20:00Z', text: 'gm trenches. floor dropped 40% overnight, still building and dropping alpha.', likes: 132, retweets: 18, replies: 22 },
  { id: 'k4', createdAt: '2026-02-06T16:10:00Z', text: 'free mint thread dropping tonight. weak hands left the chat.', likes: 198, retweets: 35, replies: 29 },
  { id: 'k5', createdAt: '2026-02-07T15:05:00Z', text: 'collab alpha for emperor journal holders. bear market is literally free discount season.', likes: 175, retweets: 29, replies: 19 },
  { id: 'k6', createdAt: '2026-02-08T13:30:00Z', text: 'gm. buying the blood on jpegs nobody wants right now.', likes: 164, retweets: 22, replies: 24 },
  { id: 'k7', createdAt: '2026-02-09T18:00:00Z', text: 'another nft funeral thread on my tl lmao zoom out', likes: 210, retweets: 31, replies: 27 },
  { id: 'k8', createdAt: '2026-02-10T11:45:00Z', text: 'shipping new collab sheet for the trenches. still here.', likes: 148, retweets: 19, replies: 15 },
  { id: 'k9', createdAt: '2026-02-11T17:15:00Z', text: 'nft floor down bad again. honestly calling the bottom is in for pfps right here.', likes: 191, retweets: 20, replies: 44 },
  { id: 'k10', createdAt: '2026-02-12T12:10:00Z', text: 'gm. still minting, still shipping.', likes: 120, retweets: 14, replies: 18 },
  { id: 'k11', createdAt: '2026-02-13T19:00:00Z', text: 'whoever said nfts are dead clearly missed the wl rush today 💀', likes: 229, retweets: 37, replies: 33 },
  { id: 'k12', createdAt: '2026-02-25T03:51:00Z', text: 'OFFSHORE CEX WITHDRAWALS FROZEN AGAIN?? DELETE THE WHOLE EXCHANGE I AM BEGGING 😭🔥', likes: 412, retweets: 78, replies: 94 },
  { id: 'k13', createdAt: '2026-02-26T09:15:00Z', text: 'not your keys not your coins. withdrew to cold wallet and went back to shipping collabs.', likes: 205, retweets: 33, replies: 21 },
  { id: 'k14', createdAt: '2026-03-14T04:10:00Z', text: 'dev sold the launchpad lp and blamed a multisig bug 💀 absolute criminals. rigged garbage market!!', likes: 389, retweets: 64, replies: 71 },
  { id: 'k15', createdAt: '2026-03-15T14:00:00Z', text: 'survived another rug pull week. back to free mint research.', likes: 162, retweets: 23, replies: 17 },
  { id: 'k16', createdAt: '2026-04-08T16:40:00Z', text: 'sec sending subpoenas to dex frontends while real scammers walk free. wtf is this regulation crackdown', likes: 278, retweets: 52, replies: 46 },
  { id: 'k17', createdAt: '2026-04-09T11:00:00Z', text: 'ignore the fud, keep building. regulation noise fades every cycle.', likes: 155, retweets: 21, replies: 16 },
  { id: 'k18', createdAt: '2026-05-06T02:19:00Z', text: 'stablecoin depeg to 0.91 and my tl has instant 2022 flashbacks 😭 gm anyway', likes: 334, retweets: 59, replies: 51 },
  { id: 'k19', createdAt: '2026-05-07T15:30:00Z', text: 'peg recovered, weak hands liquidated. buying fear always works.', likes: 190, retweets: 28, replies: 22 },
  { id: 'k20', createdAt: '2026-06-12T18:20:00Z', text: 'summer chop is brutal. volume dead, mcdonalds memes peaking. still posting alpha.', likes: 173, retweets: 24, replies: 28 },
  { id: 'k21', createdAt: '2026-07-12T22:15:00Z', text: 'another 110m bridge exploit on a sunday night. revoke your wallets and stay safe trenches.', likes: 295, retweets: 88, replies: 39 },
  { id: 'k22', createdAt: '2026-08-05T03:08:00Z', text: 'F&G AT 8. BLACK MONDAY NUKE. 2.8B LIQUIDATED. WE ARE ALL IN THE TRENCHES TOGETHER, GM 🪳', likes: 521, retweets: 112, replies: 89 },
  { id: 'k23', createdAt: '2026-08-06T12:00:00Z', text: 'bottom is in. generational shakeout. shipping 2 new collabs this week.', likes: 268, retweets: 43, replies: 35 },
  { id: 'k24', createdAt: '2026-09-08T14:40:00Z', text: 'another nft marketplace sunsetting. "nft is dead" crowd celebrating while we mint for free.', likes: 214, retweets: 31, replies: 26 },
  { id: 'k25', createdAt: '2026-10-09T04:22:00Z', text: 'cex insolvency thread storm at 4am again. sick of this cabal bullshit every october!!', likes: 342, retweets: 49, replies: 62 },
  { id: 'k26', createdAt: '2026-10-10T13:10:00Z', text: 'fud debunked in 48 hours as usual. back to building.', likes: 187, retweets: 27, replies: 19 },
  { id: 'k27', createdAt: '2026-11-11T17:00:00Z', text: 'global tax crackdown fud hitting the tl. zoom out and keep shipping.', likes: 169, retweets: 22, replies: 24 },
  { id: 'k28', createdAt: '2026-12-02T11:30:00Z', text: 'december tax-loss capitulation. survived 2026 trenches and still posting free mints 👀', likes: 284, retweets: 48, replies: 41 },
  { id: 'k29', createdAt: '2026-12-03T12:15:00Z', text: 'gm. if u are still reading this in dec 2026 u are a certified diamond cockroach.', likes: 239, retweets: 39, replies: 33 },
  { id: 'k30', createdAt: '2026-12-04T15:00:00Z', text: 'dropping final 2026 collab alpha thread tonight. not leaving.', likes: 201, retweets: 32, replies: 25 },
  // Extra posts across fear windows to accurately reflect Kreko's 47 FUD wave hits
  { id: 'k31', createdAt: '2026-01-19T14:00:00Z', text: 'btc to 10k callers louder than ever. ignore the fud.', likes: 150, retweets: 19, replies: 14 },
  { id: 'k32', createdAt: '2026-02-14T15:00:00Z', text: 'free mint wl giveaway for nft believers still here.', likes: 190, retweets: 44, replies: 58 },
  { id: 'k33', createdAt: '2026-02-27T11:00:00Z', text: 'cex proof of reserves panic calming down. still building.', likes: 140, retweets: 16, replies: 12 },
  { id: 'k34', createdAt: '2026-03-17T16:00:00Z', text: 'another rug pull on meme launchpad. stick to real communities.', likes: 175, retweets: 25, replies: 21 },
  { id: 'k35', createdAt: '2026-04-12T13:00:00Z', text: 'regulation crackdown cant stop open source builders.', likes: 162, retweets: 21, replies: 15 },
  { id: 'k36', createdAt: '2026-05-09T14:00:00Z', text: 'depeg fud faded. back to minting.', likes: 149, retweets: 18, replies: 13 },
  { id: 'k37', createdAt: '2026-07-14T17:00:00Z', text: 'bridge exploit postmortem thread. stay safe out there.', likes: 210, retweets: 36, replies: 22 },
  { id: 'k38', createdAt: '2026-08-08T15:00:00Z', text: 'post black monday rebuild. shipping nonstop.', likes: 188, retweets: 29, replies: 20 },
  { id: 'k39', createdAt: '2026-09-11T16:00:00Z', text: 'nft floor waking up slowly while bears sleep.', likes: 177, retweets: 23, replies: 19 },
  { id: 'k40', createdAt: '2026-10-12T14:00:00Z', text: 'exchange insolvency rumors every month like clockwork 💀', likes: 196, retweets: 28, replies: 26 },
  { id: 'k41', createdAt: '2026-11-15T15:00:00Z', text: 'regulation crackdown fud again while we keep shipping free mints.', likes: 185, retweets: 24, replies: 18 },
];

const TRENCH_INTERN_POSTS: RawPost[] = [
  { id: 't1', createdAt: '2026-01-17T13:00:00Z', text: 'etf bleed week again. inhaling copium and updating my spreadsheet.', likes: 62, retweets: 8, replies: 14 },
  { id: 't2', createdAt: '2026-02-06T03:20:00Z', text: 'nft floor down 70% since january. bottom is in right?? right?! 😭', likes: 88, retweets: 11, replies: 29 },
  { id: 't3', createdAt: '2026-02-07T14:00:00Z', text: 'gm. still shipping my testnet dashboard even if nobody is online.', likes: 54, retweets: 7, replies: 9 },
  { id: 't4', createdAt: '2026-02-08T15:00:00Z', text: 'building v2 through the nft funeral.', likes: 49, retweets: 6, replies: 8 },
  { id: 't5', createdAt: '2026-02-09T16:00:00Z', text: 'gm trenches, weak hands shaken out.', likes: 51, retweets: 5, replies: 7 },
  { id: 't6', createdAt: '2026-02-10T11:00:00Z', text: 'free mint season never dies.', likes: 68, retweets: 9, replies: 11 },
  { id: 't7', createdAt: '2026-02-26T04:15:00Z', text: 'if this cex freezes my $420 usdt i am literally moving to the woods!! wtf!!', likes: 145, retweets: 21, replies: 37 },
  { id: 't8', createdAt: '2026-03-15T19:00:00Z', text: 'got rugged by another cabal launchpad. sick of these scammers.', likes: 92, retweets: 14, replies: 23 },
  { id: 't9', createdAt: '2026-04-09T14:00:00Z', text: 'sec subpoena week. ignore the fud and code.', likes: 71, retweets: 10, replies: 12 },
  { id: 't10', createdAt: '2026-05-06T02:50:00Z', text: 'stablecoin depeg to 0.91. gm from the trenches, not selling.', likes: 110, retweets: 17, replies: 19 },
  { id: 't11', createdAt: '2026-07-12T20:00:00Z', text: 'bridge hack drained 110m. revoking everything right now.', likes: 83, retweets: 15, replies: 16 },
  { id: 't12', createdAt: '2026-08-05T03:40:00Z', text: 'black monday nuke. bottom is in (3rd time saying this). gm 💀', likes: 164, retweets: 26, replies: 41 },
  { id: 't13', createdAt: '2026-09-09T15:00:00Z', text: 'nft marketplace sunsetting, still holding my jpegs.', likes: 58, retweets: 8, replies: 13 },
  { id: 't14', createdAt: '2026-10-09T18:00:00Z', text: 'cex insolvency fud again. withdrew to ledger, back to building.', likes: 79, retweets: 12, replies: 15 },
  { id: 't15', createdAt: '2026-11-12T16:00:00Z', text: 'tax crackdown fud. zoom out.', likes: 64, retweets: 9, replies: 11 },
  { id: 't16', createdAt: '2026-12-01T13:00:00Z', text: 'december capitulation survived. still shipping.', likes: 82, retweets: 11, replies: 14 },
  { id: 't17', createdAt: '2026-02-11T14:00:00Z', text: 'gm. still shipping free mint tools through the bear.', likes: 74, retweets: 10, replies: 12 },
  { id: 't18', createdAt: '2026-02-12T15:00:00Z', text: 'building v2 on testnet while everyone panics.', likes: 69, retweets: 9, replies: 10 },
  { id: 't19', createdAt: '2026-02-13T16:00:00Z', text: 'ignore the fud, keep shipping.', likes: 77, retweets: 11, replies: 13 },
];

const CT_TOURIST_POSTS: RawPost[] = [
  { id: 'c1', createdAt: '2026-01-18T17:00:00Z', text: 'btc dumping again, it\'s over. sold everything and taking a break.', likes: 14, retweets: 1, replies: 22 },
  { id: 'c2', createdAt: '2026-02-25T20:00:00Z', text: 'withdrawing everything from cex right now. we\'re cooked 😭', likes: 21, retweets: 3, replies: 18 },
  { id: 'c3', createdAt: '2026-03-16T15:00:00Z', text: 'got rugged again. i quit crypto for real this time. garbage scam.', likes: 19, retweets: 2, replies: 28 },
  { id: 'c4', createdAt: '2026-05-05T19:00:00Z', text: 'stablecoin depeg!! going to zero!! leaving crypto!!', likes: 27, retweets: 4, replies: 34 },
  { id: 'c5', createdAt: '2026-06-15T14:00:00Z', text: 'applied to wendys today. dead chain, bored.', likes: 31, retweets: 5, replies: 16 },
  { id: 'c6', createdAt: '2026-08-22T12:00:00Z', text: 'green candle today?? we are so back!!', likes: 48, retweets: 6, replies: 12 },
  { id: 'c7', createdAt: '2026-10-25T16:00:00Z', text: 'is it safe to buy back in yet?', likes: 35, retweets: 2, replies: 19 },
  { id: 'c8', createdAt: '2026-05-06T18:00:00Z', text: 'ok maybe buying a tiny dip on this depeg bounce', likes: 33, retweets: 4, replies: 11 },
  { id: 'c9', createdAt: '2026-05-07T14:00:00Z', text: 'still watching from the sidelines, gm i guess', likes: 29, retweets: 2, replies: 9 },
];

const GHOSTED_POSTS: RawPost[] = [
  { id: 'g1', createdAt: '2026-01-15T18:00:00Z', text: 'btc to 10k. it\'s over. logging off until 2028.', likes: 9, retweets: 0, replies: 6 },
  { id: 'g2', createdAt: '2026-06-18T11:00:00Z', text: 'touch grass season.', likes: 12, retweets: 1, replies: 4 },
];

const NON_ENGLISH_POSTS: RawPost[] = [
  { id: 'ne1', createdAt: '2026-02-08T14:00:00Z', text: 'gm 今日も開発中 nft はまだ死んでない', likes: 42, retweets: 6, replies: 8, lang: 'ja' },
  { id: 'ne2', createdAt: '2026-05-06T12:00:00Z', text: 'depeg パニックだけど買い増し', likes: 55, retweets: 9, replies: 11, lang: 'ja' },
  { id: 'ne3', createdAt: '2026-08-05T03:30:00Z', text: 'ブラックマンデーでも生き残った gm', likes: 78, retweets: 14, replies: 15, lang: 'ja' },
  { id: 'ne4', createdAt: '2026-10-10T10:00:00Z', text: 'FUD なんて気にせず build するだけ', likes: 49, retweets: 7, replies: 6, lang: 'ja' },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Generates a deterministic, clearly-labeled EXAMPLE DATA dossier for any arbitrary handle in demo mode.
 */
function buildSeededDemoPosts(handle: string): RawPost[] {
  const seed = hashString(handle.toLowerCase());
  const pool: RawPost[] = [...KREKO_POSTS, ...TRENCH_INTERN_POSTS, ...CT_TOURIST_POSTS];
  const count = 8 + (seed % 22); // 8 to 29 posts
  const picked: RawPost[] = [];
  for (let i = 0; i < count; i++) {
    const idx = (seed + i * 7) % pool.length;
    const base = pool[idx];
    picked.push({
      ...base,
      id: `demo-${handle}-${i}`,
      likes: Math.max(5, Math.round(base.likes * (0.4 + ((seed + i) % 10) * 0.12))),
    });
  }
  return picked;
}

export const FEATURED_DEMO_HANDLES = [
  '0xKreko',
  'trench_intern',
  'ct_tourist',
  'ghosted_degen',
] as const;

export function getDemoDossier(rawHandle: string): Dossier {
  const clean = rawHandle.replace(/^@/, '').trim();
  const key = clean.toLowerCase();
  const fngPoints = buildFallbackFngHistory();
  const fngMap = new Map(fngPoints.map((p) => [p.date, p.value]));

  if (key === '0xkreko' || key === 'kreko') {
    const classified = KREKO_POSTS.map((p) => classifyPostHeuristic(p, fngMap));
    return buildDossierFromPosts({
      handle: '0xKreko',
      displayName: 'Kreko',
      avatarUrl: '/avatars/kreko.jpg',
      posts: classified,
      fngPoints,
      isDemo: true,
      dataStatus: 'demo',
      dataNotice: 'EXAMPLE DATA — demo dossier modeled on @0xKreko. Add X_BEARER_TOKEN for live X API stats.',
    });
  }

  if (key === 'trench_intern') {
    const classified = TRENCH_INTERN_POSTS.map((p) => classifyPostHeuristic(p, fngMap));
    return buildDossierFromPosts({
      handle: 'trench_intern',
      displayName: 'trench intern',
      avatarUrl: null,
      posts: classified,
      fngPoints,
      isDemo: true,
      dataStatus: 'demo',
      dataNotice: 'EXAMPLE DATA — sample Trench Veteran profile.',
    });
  }

  if (key === 'ct_tourist') {
    const classified = CT_TOURIST_POSTS.map((p) => classifyPostHeuristic(p, fngMap));
    return buildDossierFromPosts({
      handle: 'ct_tourist',
      displayName: 'CT Tourist',
      avatarUrl: null,
      posts: classified,
      fngPoints,
      isDemo: true,
      dataStatus: 'demo',
      dataNotice: 'EXAMPLE DATA — sample Bull Market Tourist profile.',
    });
  }

  if (key === 'ghosted_degen') {
    const classified = GHOSTED_POSTS.map((p) => classifyPostHeuristic(p, fngMap));
    return buildDossierFromPosts({
      handle: 'ghosted_degen',
      displayName: 'ghosted degen',
      avatarUrl: null,
      posts: classified,
      fngPoints,
      isDemo: true,
      dataStatus: 'demo',
      dataNotice: 'EXAMPLE DATA — sample Ghosted CT profile.',
    });
  }

  if (key === 'zero_posts') {
    return buildDossierFromPosts({
      handle: 'zero_posts',
      displayName: 'Zen Monk',
      avatarUrl: null,
      posts: [],
      fngPoints,
      isDemo: true,
      dataStatus: 'no_posts',
      dataNotice: 'EXAMPLE DATA — 0 bear-market posts found. We never fabricate missing stats.',
    });
  }

  if (key === 'brand_new_anon') {
    return buildDossierFromPosts({
      handle: 'brand_new_anon',
      displayName: 'Brand New Anon',
      avatarUrl: null,
      posts: [],
      fngPoints,
      isDemo: true,
      dataStatus: 'new_account',
      dataNotice: 'EXAMPLE DATA — account created after the 2026 bear window. Welcome to the trenches.',
    });
  }

  if (key === 'non_english_ct') {
    const classified = NON_ENGLISH_POSTS.map((p) => classifyPostHeuristic(p, fngMap));
    return buildDossierFromPosts({
      handle: 'non_english_ct',
      displayName: 'Tokyo Trencher',
      avatarUrl: null,
      posts: classified,
      fngPoints,
      isDemo: true,
      dataStatus: 'non_english_heavy',
      dataNotice: 'EXAMPLE DATA — mostly non-English timeline detected; keyword FUD counts may undercount local slang.',
    });
  }

  const seeded = buildSeededDemoPosts(clean).map((p) => classifyPostHeuristic(p, fngMap));
  return buildDossierFromPosts({
    handle: clean,
    displayName: clean,
    avatarUrl: null,
    posts: seeded,
    fngPoints,
    isDemo: true,
    dataStatus: 'demo',
    dataNotice: `EXAMPLE DATA (DEMO MODE) — preview dossier for @${clean}. Configure X_BEARER_TOKEN in .env.local for real timeline analysis.`,
  });
}

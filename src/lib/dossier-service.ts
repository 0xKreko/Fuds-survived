import { Dossier, LeaderboardEntry } from '@/types/dossier';
import { getCachedDossier, listCachedLeaderboardEntries, setCachedDossier } from './cache';
import { classifyPostsWithOptionalLLM } from './classifier';
import { FEATURED_DEMO_HANDLES, getDemoDossier } from './demo-data';
import { getFngHistory, getFngMap } from './fng';
import { buildDossierFromPosts } from './scoring';
import { sanitizeHandle } from './share';
import { fetchUserBearMarketPosts, hasLiveXApiKey } from './x-api';

export async function getOrBuildDossier(rawHandle: string): Promise<Dossier> {
  const handle = sanitizeHandle(rawHandle) || '0xKreko';

  // 1. Check 24h cache
  const cached = getCachedDossier(handle);
  if (cached) return cached;

  // 2. If no X API key, serve clearly labeled Demo Mode dossier
  if (!hasLiveXApiKey()) {
    const demo = getDemoDossier(handle);
    setCachedDossier(demo);
    return demo;
  }

  // 3. Live X API + F&G + optional Gemini pipeline
  const [{ points: fngPoints }, xResult] = await Promise.all([
    getFngHistory(),
    fetchUserBearMarketPosts(handle),
  ]);

  if (xResult.status === 'protected' && xResult.user) {
    const dossier = buildDossierFromPosts({
      handle: xResult.user.username,
      displayName: xResult.user.name,
      avatarUrl: xResult.user.profileImageUrl,
      posts: [],
      fngPoints,
      isDemo: false,
      dataStatus: 'protected',
      dataNotice: xResult.errorMessage,
    });
    setCachedDossier(dossier);
    return dossier;
  }

  if (xResult.status !== 'ok' || !xResult.user) {
    // Never fabricate live data; fall back to honest error/empty state or demo notice
    return buildDossierFromPosts({
      handle,
      displayName: `@${handle}`,
      avatarUrl: null,
      posts: [],
      fngPoints,
      isDemo: false,
      dataStatus: 'no_posts',
      dataNotice: xResult.errorMessage || `Could not fetch public posts for @${handle}.`,
    });
  }

  const fngMap = getFngMap(fngPoints);
  const classified = await classifyPostsWithOptionalLLM(xResult.posts, fngMap);
  const dossier = buildDossierFromPosts({
    handle: xResult.user.username,
    displayName: xResult.user.name,
    avatarUrl: xResult.user.profileImageUrl,
    posts: classified,
    fngPoints,
    isDemo: false,
  });

  setCachedDossier(dossier);
  return dossier;
}

export function getLeaderboard(): LeaderboardEntry[] {
  // Ensure featured demo profiles are always seeded in the leaderboard
  const existing = listCachedLeaderboardEntries();
  const seen = new Set(existing.map((e) => e.handle.toLowerCase()));

  for (const h of FEATURED_DEMO_HANDLES) {
    if (!seen.has(h.toLowerCase())) {
      const d = getDemoDossier(h);
      setCachedDossier(d);
    }
  }

  return listCachedLeaderboardEntries();
}

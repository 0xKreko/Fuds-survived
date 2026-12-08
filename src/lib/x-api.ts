import { RawPost } from '@/types/dossier';

export interface XUserResult {
  status: 'ok' | 'not_found' | 'protected' | 'rate_limited' | 'error';
  user?: {
    id: string;
    username: string;
    name: string;
    profileImageUrl: string | null;
    createdAt?: string;
  };
  posts: RawPost[];
  errorMessage?: string;
}

const BEAR_WINDOW_START = '2026-01-01T00:00:00Z';

export function hasLiveXApiKey(): boolean {
  return Boolean(process.env.X_BEARER_TOKEN && process.env.X_BEARER_TOKEN.trim().length > 10);
}

export async function fetchUserBearMarketPosts(rawHandle: string): Promise<XUserResult> {
  const token = process.env.X_BEARER_TOKEN?.trim();
  const handle = rawHandle.replace(/^@/, '').trim();
  const maxPosts = Math.min(400, Math.max(20, Number(process.env.MAX_POSTS_PER_USER) || 200));

  if (!token) {
    return { status: 'error', posts: [], errorMessage: 'Missing X_BEARER_TOKEN' };
  }

  try {
    // 1. Lookup user profile
    const userRes = await fetch(
      `https://api.x.com/2/users/by/username/${encodeURIComponent(handle)}?user.fields=profile_image_url,protected,created_at`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      }
    );

    if (userRes.status === 429) {
      return { status: 'rate_limited', posts: [], errorMessage: 'X API rate limit reached. Try again in a few minutes.' };
    }
    if (userRes.status === 404) {
      return { status: 'not_found', posts: [], errorMessage: `@${handle} was not found on X.` };
    }
    if (!userRes.ok) {
      return { status: 'error', posts: [], errorMessage: `X API user lookup failed (${userRes.status}).` };
    }

    const userJson = (await userRes.json()) as {
      data?: {
        id: string;
        username: string;
        name: string;
        profile_image_url?: string;
        protected?: boolean;
        created_at?: string;
      };
      errors?: Array<{ detail?: string }>;
    };

    if (!userJson.data) {
      return {
        status: 'not_found',
        posts: [],
        errorMessage: userJson.errors?.[0]?.detail || `@${handle} not found or suspended.`,
      };
    }

    const user = {
      id: userJson.data.id,
      username: userJson.data.username,
      name: userJson.data.name,
      profileImageUrl: userJson.data.profile_image_url
        ? userJson.data.profile_image_url.replace('_normal', '_400x400')
        : null,
      createdAt: userJson.data.created_at,
    };

    if (userJson.data.protected) {
      return {
        status: 'protected',
        user,
        posts: [],
        errorMessage: `@${handle} has protected posts — we only read public timelines.`,
      };
    }

    // 2. Fetch paginated timeline capped at maxPosts
    const posts: RawPost[] = [];
    let paginationToken: string | undefined;

    while (posts.length < maxPosts) {
      const remaining = maxPosts - posts.length;
      const pageSize = Math.min(100, Math.max(10, remaining));
      const params = new URLSearchParams({
        max_results: String(pageSize),
        start_time: BEAR_WINDOW_START,
        exclude: 'retweets',
        'tweet.fields': 'created_at,public_metrics,lang',
      });
      if (paginationToken) {
        params.set('pagination_token', paginationToken);
      }

      const tweetsRes = await fetch(
        `https://api.x.com/2/users/${encodeURIComponent(user.id)}/tweets?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        }
      );

      if (tweetsRes.status === 429) {
        break; // Return whatever we fetched so far rather than failing completely
      }
      if (!tweetsRes.ok) {
        break;
      }

      const tweetsJson = (await tweetsRes.json()) as {
        data?: Array<{
          id: string;
          text: string;
          created_at?: string;
          lang?: string;
          public_metrics?: {
            like_count?: number;
            retweet_count?: number;
            reply_count?: number;
            quote_count?: number;
          };
        }>;
        meta?: { next_token?: string };
      };

      if (!tweetsJson.data || tweetsJson.data.length === 0) break;

      for (const t of tweetsJson.data) {
        posts.push({
          id: t.id,
          text: t.text,
          createdAt: t.created_at || new Date().toISOString(),
          likes: t.public_metrics?.like_count ?? 0,
          retweets: t.public_metrics?.retweet_count ?? 0,
          replies: t.public_metrics?.reply_count ?? 0,
          quotes: t.public_metrics?.quote_count ?? 0,
          lang: t.lang,
        });
      }

      paginationToken = tweetsJson.meta?.next_token;
      if (!paginationToken) break;
    }

    return { status: 'ok', user, posts };
  } catch (err) {
    return {
      status: 'error',
      posts: [],
      errorMessage: err instanceof Error ? err.message : 'Unexpected X API error',
    };
  }
}

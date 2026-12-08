export type FudCategory =
  | 'exchange_insolvency'
  | 'nft_is_dead'
  | 'rug_exit_scam'
  | 'regulation_crackdown'
  | 'btc_to_10k'
  | 'stablecoin_depeg';

export type PostClassification =
  | 'fud_spreading'
  | 'fud_fighting'
  | 'cope'
  | 'build'
  | 'panic'
  | 'rage'
  | 'neutral';

export type BadgeTier =
  | 'DIAMOND COCKROACH'
  | 'TRENCH VETERAN'
  | 'PART-TIME BELIEVER'
  | 'BULL MARKET TOURIST'
  | 'GHOSTED CT';

export type CardTone = 'flex' | 'roast';

export interface FudEvent {
  id: string;
  title: string;
  shortLabel: string;
  category: FudCategory;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  fngLow: number;
  severity: 1 | 2 | 3 | 4 | 5;
  keywords: string[];
  summary: string;
}

export interface FngPoint {
  date: string; // YYYY-MM-DD
  value: number; // 0-100
  classification: string;
}

export interface RawPost {
  id: string;
  text: string;
  createdAt: string; // ISO string
  likes: number;
  retweets: number;
  replies: number;
  quotes?: number;
  lang?: string;
}

export interface ClassifiedPost extends RawPost {
  classification: PostClassification;
  emotionIntensity: number; // 0-100
  fngOnDay: number;
  matchedEventIds: string[];
  matchedCategories: FudCategory[];
  safeToFeature: boolean;
}

export interface FudCategoryCount {
  category: FudCategory;
  label: string;
  count: number;
}

export interface TopFudSurvived {
  eventId: string;
  title: string;
  shortLabel: string;
  category: FudCategory;
  date: string;
  fngLow: number;
  reaction: 'FUDDED BACK' | 'IGNORED & BUILT' | 'PANIC POSTED' | 'COPIUM OVERDOSE' | 'LURKED THROUGH';
  postCount: number;
}

export interface RageExhibit {
  id: string;
  text: string;
  date: string;
  fngOnDay: number;
  likes: number;
  replies: number;
  retweets: number;
  intensityScore: number; // 0-100
  tag: string; // e.g. "3AM MELTDOWN", "RATIO MAGNET", "CAPSLOCK CRASH"
}

export interface SecretBadge {
  id: string;
  label: string;
  icon: string;
  description: string;
  rarityPct: number;
}

export interface ScoreBreakdown {
  consistency: number; // max 30
  streak: number;      // max 25
  engagement: number;  // max 20
  buildVsCope: number; // max 15
  worstDayBonus: number; // max 10
  total: number;       // 0-100
}

export interface ReactionCounts {
  fuddedBack: number;
  ignoredAndBuilt: number;
  panicPosted: number;
}

export interface TimelinePoint {
  date: string;
  fng: number;
  posts: number;
  eventLabel?: string;
}

export interface Dossier {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  isDemo: boolean;
  dataStatus: 'live' | 'demo' | 'no_posts' | 'protected' | 'new_account' | 'non_english_heavy';
  dataNotice?: string;
  analyzedAt: string;
  postsAnalyzed: number;
  bearWindowLabel: string;

  // Hero metrics
  fudsSurvived: number;
  score: number;
  level: 1 | 2 | 3 | 4 | 5;
  badge: BadgeTier;
  badgeEmoji: string;
  rarityPct: number; // e.g. 3.2 means "only 3.2% of CT got this badge"
  longestFearStreakDays: number;
  worstDaySurvived: {
    date: string;
    fng: number;
    posted: boolean;
  };

  // Breakdowns
  breakdown: ScoreBreakdown;
  fudLog: FudCategoryCount[];
  topFuds: TopFudSurvived[];
  reactions: ReactionCounts;
  rageExhibits: RageExhibit[];
  secretBadges: SecretBadge[];

  // Copy
  verdictFlex: string;
  verdictRoast: string;
  punchlineFlex: string;
  punchlineRoast: string;

  // Timeline for survival chart
  timeline: TimelinePoint[];
}

export interface VersusResult {
  userA: Dossier;
  userB: Dossier;
  winner: 'A' | 'B' | 'TIE';
  margin: number;
  headline: string;
  subline: string;
}

export interface LeaderboardEntry {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  fudsSurvived: number;
  score: number;
  badge: BadgeTier;
  badgeEmoji: string;
  level: number;
  isDemo: boolean;
  updatedAt: string;
}

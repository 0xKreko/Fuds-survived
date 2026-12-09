export type TierId =
  | 'iron_titan'
  | 'bear_warlord'
  | 'trench_survivor'
  | 'part_time_copium'
  | 'paper_tourist';

export type DataSourceMode =
  | 'live_x'
  | 'calibrated'
  | 'demo_archetype'
  | 'no_posts'
  | 'protected';

export type CardTone = 'flex' | 'roast';

export type TierArtPath =
  | '/art/tier-titan.jpg'
  | '/art/tier-warlord.jpg'
  | '/art/tier-survivor.jpg'
  | '/art/tier-tourist.jpg';

export interface CalibrationInput {
  activeWeeks: number; // 0-52
  redDayGrit: number; // 0-100
  longestStreakDays: number; // 0-90
  builderSignal: number; // 0-100
}

export interface BullPhasePoint {
  phase: string;
  stayConsistent: number;
  foldToday: number;
}

export interface BullProjection {
  multiplier: number;
  multiplierLabel: string;
  projectedFrom10k: number;
  projectedFrom10kLabel: string;
  exitTier: string;
  curve: BullPhasePoint[];
}

export interface ToughnessPillars {
  consistency: number; // 0-30 pts: Bear Consistency — showing up every red week
  redDayGrit: number; // 0-25 pts: Red-Day Grit — posting when F&G < 30
  streak: number; // 0-25 pts: Conviction Streak — unbroken grind through chop
  builderSignal: number; // 0-20 pts: Builder & Alpha Signal — shipping vs panic-posting
  total: number; // 0-100
}

export interface BearReceipt {
  id: string;
  text: string;
  date: string;
  fngOnDay: number;
  likes: number;
  replies: number;
  retweets: number;
  kind: 'toughest_post' | 'unfiltered_meltdown';
  tag: string;
}

export interface ToughnessBadge {
  id: string;
  label: string;
  desc: string;
}

export interface ToughnessReport {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  sourceMode: DataSourceMode;
  sourceLabel: string;
  sourceExplanation: string;
  analyzedAt: string;
  postsAnalyzed: number;
  activeBearWeeks: number;
  longestStreakDays: number;
  redDaysPosted: number;
  score: number; // 0-100
  tierId: TierId;
  tierName: string;
  tierRank: string; // e.g. "TOP 2.8% OF CT"
  artPath: TierArtPath;
  pillars: ToughnessPillars;
  bullProjection: BullProjection;
  receipts: BearReceipt[];
  badges: ToughnessBadge[];
  verdictFlex: string;
  verdictRoast: string;
  headlineFlex: string;
  headlineRoast: string;
  calibration?: CalibrationInput;
}

export interface VersusReport {
  userA: ToughnessReport;
  userB: ToughnessReport;
  winner: 'A' | 'B' | 'TIE';
  scoreDiff: number;
  multiplierDiff: string;
  headline: string;
  subline: string;
}

export interface LeaderboardRow {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  score: number;
  tierName: string;
  artPath: TierArtPath;
  multiplierLabel: string;
  activeBearWeeks: number;
  sourceMode: DataSourceMode;
}

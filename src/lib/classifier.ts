import {
  ClassifiedPost,
  FudCategory,
  FudEvent,
  PostClassification,
  RawPost,
} from '@/types/dossier';
import fudEventsData from '@/data/fud-events.json';
import { lookupFngForDate } from './fng';

export const FUD_EVENTS: FudEvent[] = fudEventsData as FudEvent[];

// Strict safety blocklist: never feature slurs, self-harm, or targeted harassment as a rage exhibit.
const UNSAFE_PATTERNS: RegExp[] = [
  /\bkys\b/i,
  /\bkill\s+yourself\b/i,
  /\bkill\s+urself\b/i,
  /\bsuicide\b/i,
  /\bdoxx?(ed|ing)?\b/i,
  /\bswatt?(ed|ing)?\b/i,
  /\bn[i1!][g9]{2}[e3a@]r/i,
  /\bf[a@][g9]{2}[o0]t/i,
  /\br[e3]t[a@]rd(ed|s)?\b/i,
  /\btr[a@]nn(y|ie)/i,
  /\bk[i1]ke\b/i,
  /\bsp[i1]c\b/i,
  /\bch[i1]nk\b/i,
  /\bhope\s+(u|you)\s+die\b/i,
];

const BUILD_KEYWORDS = [
  'shipping',
  'building',
  'buidl',
  'free mint',
  'collab',
  'deployed',
  'launched',
  'testnet',
  'mainnet',
  'devnet',
  'open source',
  'cooking',
  'v2',
  'roadmap',
  'alpha',
  'thread',
  'research',
  'gm',
  'still here',
  'accumulating',
  'minting',
];

const FUD_FIGHTING_KEYWORDS = [
  'fud',
  'zoom out',
  'noise',
  'shakeout',
  'weak hands',
  'ignore the fud',
  'generational',
  'buying the blood',
  'buying fear',
  'not leaving',
  'diamond',
  'fake news',
  'debunked',
  'survived worse',
  'free discount',
];

const COPE_KEYWORDS = [
  'bottom is in',
  'bottom',
  'we are so back',
  'this time is different',
  'just a healthy pullback',
  'healthy dip',
  'copium',
  'inhaling',
  'maybe next cycle',
  'in it for the tech',
  'long term holder now',
  'diamond handing to zero',
  'mcdonalds',
  'wendys',
];

const PANIC_KEYWORDS = [
  'it\'s over',
  'its over',
  'we\'re cooked',
  'were cooked',
  'so cooked',
  'going to zero',
  'zero',
  'sold everything',
  'capitulated',
  'i quit',
  'leaving crypto',
  'liquidated',
  'wiped out',
  'ruined',
  'pulling out',
  'withdrawing everything',
  'bank run',
];

const RAGE_KEYWORDS = [
  'delete the whole chain',
  'burn it all',
  'scam',
  'cabal',
  'criminals',
  'crime',
  'jail',
  'rigged',
  'manipulated',
  'clowns',
  'garbage',
  'trash',
  'begging',
  'tired of this',
  'sick of',
  'wtf',
  'stfu',
  'fuck',
  'bullshit',
  'unbelievable',
  'exit liquidity',
  'rugged',
  'dev sold',
  'insiders',
];

const FUD_SPREADING_KEYWORDS = [
  'insolvent',
  'bankrupt',
  'withdraw now',
  'get your funds out',
  'nfts are dead',
  'nft is dead',
  'btc to 10k',
  'going to 10k',
  'depeg',
  'ponzi',
  'dead chain',
  'rug pull',
];

export function isPostSafeToFeature(text: string): boolean {
  for (const rx of UNSAFE_PATTERNS) {
    if (rx.test(text)) return false;
  }
  return true;
}

function countHits(lower: string, list: string[]): number {
  let hits = 0;
  for (const kw of list) {
    if (lower.includes(kw)) hits++;
  }
  return hits;
}

function uppercaseRatio(text: string): number {
  const letters = text.replace(/[^a-zA-Z]/g, '');
  if (letters.length < 8) return 0;
  const uppers = letters.replace(/[^A-Z]/g, '').length;
  return uppers / letters.length;
}

export function matchEventsForPost(
  text: string,
  isoDate: string
): { eventIds: string[]; categories: FudCategory[] } {
  const day = isoDate.slice(0, 10);
  const lower = text.toLowerCase();
  const eventIds: string[] = [];
  const categories = new Set<FudCategory>();

  for (const ev of FUD_EVENTS) {
    const inWindow = day >= ev.startDate && day <= ev.endDate;
    const kwHit = ev.keywords.some((kw) => lower.includes(kw));

    if (inWindow && kwHit) {
      eventIds.push(ev.id);
      categories.add(ev.category);
    } else if (inWindow && ev.severity >= 5) {
      // Posting during a severity-5 crash window still counts as surviving the wave
      eventIds.push(ev.id);
      categories.add(ev.category);
    } else if (kwHit && ev.keywords.filter((kw) => lower.includes(kw)).length >= 2) {
      categories.add(ev.category);
    }
  }

  return { eventIds, categories: Array.from(categories) };
}

export function classifyPostHeuristic(
  post: RawPost,
  fngMap: Map<string, number>
): ClassifiedPost {
  const text = post.text || '';
  const lower = text.toLowerCase();
  const day = post.createdAt.slice(0, 10);
  const fngOnDay = lookupFngForDate(day, fngMap);
  const safeToFeature = isPostSafeToFeature(text);
  const { eventIds, categories } = matchEventsForPost(text, post.createdAt);

  const buildHits = countHits(lower, BUILD_KEYWORDS);
  const fightHits = countHits(lower, FUD_FIGHTING_KEYWORDS);
  const copeHits = countHits(lower, COPE_KEYWORDS);
  const panicHits = countHits(lower, PANIC_KEYWORDS);
  const rageHits = countHits(lower, RAGE_KEYWORDS);
  const spreadHits = countHits(lower, FUD_SPREADING_KEYWORDS);

  const caps = uppercaseRatio(text);
  const exclamations = (text.match(/[!?]/g) || []).length;
  const cryingEmojis = (text.match(/[💀😭🤬🤡🔥💔]/g) || []).length;

  // Emotion intensity (0-100)
  let emotionIntensity = 15;
  emotionIntensity += rageHits * 22;
  emotionIntensity += panicHits * 18;
  emotionIntensity += Math.round(caps * 35);
  emotionIntensity += Math.min(20, exclamations * 5);
  emotionIntensity += Math.min(15, cryingEmojis * 6);
  if (fngOnDay <= 20) emotionIntensity += 10;
  emotionIntensity = Math.max(0, Math.min(100, emotionIntensity));

  let classification: PostClassification = 'neutral';
  if (rageHits >= 2 || (rageHits >= 1 && (caps > 0.45 || exclamations >= 2))) {
    classification = 'rage';
  } else if (panicHits >= 1 && buildHits === 0) {
    classification = 'panic';
  } else if (spreadHits >= 1 && fightHits === 0 && buildHits === 0) {
    classification = 'fud_spreading';
  } else if (fightHits >= 1) {
    classification = 'fud_fighting';
  } else if (buildHits >= 1) {
    classification = 'build';
  } else if (copeHits >= 1) {
    classification = 'cope';
  } else if (rageHits >= 1) {
    classification = 'rage';
  }

  return {
    ...post,
    classification,
    emotionIntensity,
    fngOnDay,
    matchedEventIds: eventIds,
    matchedCategories: categories,
    safeToFeature,
  };
}

/**
 * Optional Gemini 2.0 Flash enrichment for live handles when GEMINI_API_KEY is set.
 * Safely falls back to heuristic classification on any error or timeout.
 */
export async function classifyPostsWithOptionalLLM(
  posts: RawPost[],
  fngMap: Map<string, number>
): Promise<ClassifiedPost[]> {
  const baseline = posts.map((p) => classifyPostHeuristic(p, fngMap));
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || posts.length === 0) {
    return baseline;
  }

  try {
    // Only send up to 40 highest-signal posts to keep latency and cost tight
    const sample = baseline.slice(0, 40).map((p) => ({
      id: p.id,
      text: p.text.slice(0, 240),
      fng: p.fngOnDay,
    }));

    const prompt = `Classify each Crypto Twitter post into one of: fud_spreading, fud_fighting, cope, build, panic, rage, neutral. Also score emotionIntensity 0-100. Return strictly a JSON array of objects: [{"id":"...","classification":"...","emotionIntensity":0}]. Posts:\n${JSON.stringify(sample)}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      }
    );
    clearTimeout(timeout);

    if (!res.ok) return baseline;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return baseline;

    const parsed = JSON.parse(rawText) as Array<{
      id: string;
      classification: PostClassification;
      emotionIntensity: number;
    }>;
    const validLabels = new Set<PostClassification>([
      'fud_spreading',
      'fud_fighting',
      'cope',
      'build',
      'panic',
      'rage',
      'neutral',
    ]);
    const byId = new Map(parsed.map((item) => [item.id, item]));

    return baseline.map((p) => {
      const llm = byId.get(p.id);
      if (!llm || !validLabels.has(llm.classification)) return p;
      return {
        ...p,
        classification: llm.classification,
        emotionIntensity: Math.max(0, Math.min(100, Math.round(Number(llm.emotionIntensity) || p.emotionIntensity))),
      };
    });
  } catch {
    return baseline;
  }
}

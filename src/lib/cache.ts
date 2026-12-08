import fs from 'node:fs';
import path from 'node:path';
import { Dossier, LeaderboardEntry } from '@/types/dossier';

interface CacheRecord {
  expiresAt: number;
  dossier: Dossier;
}

const DEFAULT_TTL_HOURS = Number(process.env.CACHE_TTL_HOURS) || 24;
const TTL_MS = DEFAULT_TTL_HOURS * 60 * 60 * 1000;
const CACHE_DIR = path.join(process.cwd(), '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'dossiers.json');

const memoryStore = new Map<string, CacheRecord>();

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
    // Serverless / read-only filesystem: silently rely on in-memory store
  }
}

export function getCachedDossier(handle: string): Dossier | null {
  const key = handle.replace(/^@/, '').trim().toLowerCase();
  const now = Date.now();

  const mem = memoryStore.get(key);
  if (mem && mem.expiresAt > now) {
    return mem.dossier;
  }

  const disk = readDiskStore();
  const rec = disk[key];
  if (rec && rec.expiresAt > now) {
    memoryStore.set(key, rec);
    return rec.dossier;
  }

  return null;
}

export function setCachedDossier(dossier: Dossier): void {
  const key = dossier.handle.replace(/^@/, '').trim().toLowerCase();
  const record: CacheRecord = {
    expiresAt: Date.now() + TTL_MS,
    dossier,
  };
  memoryStore.set(key, record);

  const disk = readDiskStore();
  disk[key] = record;
  writeDiskStore(disk);
}

export function listCachedLeaderboardEntries(): LeaderboardEntry[] {
  const combined = new Map<string, Dossier>();
  const disk = readDiskStore();
  for (const [k, rec] of Object.entries(disk)) {
    combined.set(k, rec.dossier);
  }
  for (const [k, rec] of memoryStore.entries()) {
    combined.set(k, rec.dossier);
  }

  return Array.from(combined.values())
    .filter((d) => d.postsAnalyzed > 0)
    .map((d) => ({
      handle: d.handle,
      displayName: d.displayName,
      avatarUrl: d.avatarUrl,
      fudsSurvived: d.fudsSurvived,
      score: d.score,
      badge: d.badge,
      badgeEmoji: d.badgeEmoji,
      level: d.level,
      isDemo: d.isDemo,
      updatedAt: d.analyzedAt,
    }))
    .sort((a, b) => b.score - a.score || b.fudsSurvived - a.fudsSurvived);
}

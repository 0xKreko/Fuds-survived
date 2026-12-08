import { CardTone, Dossier, VersusResult } from '@/types/dossier';

export function getSiteUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (env) return env.replace(/\/$/, '');
  return 'https://fudssurvived.xyz';
}

export function sanitizeHandle(input: string): string {
  return input
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9_]/g, '')
    .slice(0, 20);
}

export function buildXShareIntent(params: {
  dossier: Dossier;
  tone: CardTone;
  siteUrl?: string;
  challengeMutual?: string;
}): string {
  const { dossier, tone, challengeMutual } = params;
  const base = (params.siteUrl || getSiteUrl()).replace(/\/$/, '');
  const cleanMutual = challengeMutual ? sanitizeHandle(challengeMutual) : '';

  let text = '';
  let url = `${base}/u/${encodeURIComponent(dossier.handle)}`;

  if (cleanMutual) {
    url = `${base}/vs/${encodeURIComponent(dossier.handle)}/${encodeURIComponent(cleanMutual)}`;
    text = `survived ${dossier.fudsSurvived} fud waves in 2026 (${dossier.score}/100 · ${dossier.badge.toLowerCase()} ${dossier.badgeEmoji})\n\n@${cleanMutual} let's see ur trench card, i know u panic sold 💀\n\ncount ur fuds ↓`;
  } else if (tone === 'roast') {
    text = `${dossier.fudsSurvived} fud waves survived. ${dossier.punchlineRoast}\n\nbadge: ${dossier.badge.toLowerCase()} ${dossier.badgeEmoji} (${dossier.score}/100)\n\ncheck how cooked u were in 2026 ↓`;
  } else if (dossier.score < 35) {
    text = `only survived ${dossier.fudsSurvived} fud waves in 2026 (${dossier.badge.toLowerCase()} ${dossier.badgeEmoji}) 😭\n\ni touched grass while ct burned. see ur score ↓`;
  } else {
    text = `survived ${dossier.fudsSurvived} fud waves in the 2026 bear market.\n\n${dossier.badge.toLowerCase()} ${dossier.badgeEmoji} · ${dossier.score}/100 (top ${dossier.rarityPct}%)\n"${dossier.punchlineFlex}"\n\ncount ur fuds ↓`;
  }

  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

export function buildVersusShareIntent(vs: VersusResult, siteUrl?: string): string {
  const base = (siteUrl || getSiteUrl()).replace(/\/$/, '');
  const url = `${base}/vs/${encodeURIComponent(vs.userA.handle)}/${encodeURIComponent(vs.userB.handle)}`;
  const text = `${vs.headline}\n\n@${vs.userA.handle}: ${vs.userA.fudsSurvived} fuds (${vs.userA.score}/100)\n@${vs.userB.handle}: ${vs.userB.fudsSurvived} fuds (${vs.userB.score}/100)\n\nrun a trench 1v1 ↓`;
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

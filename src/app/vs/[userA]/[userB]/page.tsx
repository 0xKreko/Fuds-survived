import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, Share2, Swords } from 'lucide-react';
import { getOrBuildDossier } from '@/lib/dossier-service';
import { compareDossiers } from '@/lib/scoring';
import { buildVersusShareIntent, sanitizeHandle } from '@/lib/share';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ userA: string; userB: string }>;
}): Promise<Metadata> {
  const { userA, userB } = await params;
  const a = sanitizeHandle(userA) || '0xKreko';
  const b = sanitizeHandle(userB) || 'ct_tourist';
  const [da, db] = await Promise.all([getOrBuildDossier(a), getOrBuildDossier(b)]);
  const vs = compareDossiers(da, db);
  const ogUrl = `/api/og/vs/${encodeURIComponent(da.handle)}/${encodeURIComponent(db.handle)}`;

  return {
    title: `@${da.handle} vs @${db.handle} — Trench Showdown | FUDS SURVIVED`,
    description: `${vs.headline} ${vs.subline}`,
    openGraph: {
      title: vs.headline,
      description: vs.subline,
      images: [{ url: ogUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: vs.headline,
      description: vs.subline,
      images: [ogUrl],
    },
  };
}

export default async function VersusPage({
  params,
}: {
  params: Promise<{ userA: string; userB: string }>;
}) {
  const { userA, userB } = await params;
  const [a, b] = await Promise.all([getOrBuildDossier(userA), getOrBuildDossier(userB)]);
  const vs = compareDossiers(a, b);
  const shareUrl = buildVersusShareIntent(vs);
  const pngUrl = `/api/card/vs/${encodeURIComponent(a.handle)}/${encodeURIComponent(b.handle)}?download=1`;

  const rows = [
    { label: 'SURVIVOR SCORE', aVal: `${a.score}/100`, bVal: `${b.score}/100`, aWin: a.score >= b.score },
    { label: 'FUDS SURVIVED', aVal: String(a.fudsSurvived), bVal: String(b.fudsSurvived), aWin: a.fudsSurvived >= b.fudsSurvived },
    { label: 'LONGEST FEAR STREAK', aVal: `${a.longestFearStreakDays}d`, bVal: `${b.longestFearStreakDays}d`, aWin: a.longestFearStreakDays >= b.longestFearStreakDays },
    { label: 'FUDDED BACK', aVal: String(a.reactions.fuddedBack), bVal: String(b.reactions.fuddedBack), aWin: a.reactions.fuddedBack >= b.reactions.fuddedBack },
    { label: 'IGNORED & BUILT', aVal: String(a.reactions.ignoredAndBuilt), bVal: String(b.reactions.ignoredAndBuilt), aWin: a.reactions.ignoredAndBuilt >= b.reactions.ignoredAndBuilt },
    { label: 'PANIC POSTED (LOWER WINS)', aVal: String(a.reactions.panicPosted), bVal: String(b.reactions.panicPosted), aWin: a.reactions.panicPosted <= b.reactions.panicPosted },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12 space-y-6">
      <div className="concrete-card overflow-hidden rounded-2xl border border-[#2c323d]">
        <div className="hazard-tape h-3.5 w-full border-b border-black" aria-hidden="true" />

        <div className="p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 font-[family-name:var(--font-anton)] text-2xl sm:text-3xl tracking-wider text-[#f5c518]">
              <Swords className="h-6 w-6" />
              <span>TRENCH SHOWDOWN // 1V1</span>
            </div>
            {(a.isDemo || b.isDemo) && (
              <span className="rounded bg-[#f5c518] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0b0c0e]">
                EXAMPLE DATA
              </span>
            )}
          </div>

          {/* Fighter Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {[
              { u: a, won: vs.winner === 'A' },
              { u: b, won: vs.winner === 'B' },
            ].map(({ u, won }) => (
              <Link
                key={u.handle}
                href={`/u/${encodeURIComponent(u.handle)}?skip=1`}
                className={`flex flex-col items-center rounded-xl border-2 p-4 text-center transition-colors ${
                  won
                    ? 'border-[#22c55e] bg-[#22c55e]/10'
                    : 'border-[#2c323d] bg-[#14171d] hover:border-[#f5c518]'
                }`}
              >
                {u.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={u.avatarUrl}
                    alt={`@${u.handle}`}
                    width={64}
                    height={64}
                    className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl border-2 border-[#f5c518] object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-xl border-2 border-[#f5c518] bg-[#1c2028] font-[family-name:var(--font-anton)] text-2xl text-[#f5c518]">
                    {u.handle.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <p className="mt-2.5 text-sm sm:text-base font-bold text-white truncate max-w-full">
                  @{u.handle}
                </p>
                <p className="mt-1 font-[family-name:var(--font-anton)] text-4xl sm:text-5xl text-[#f5f5f0] tabular-nums">
                  {String(u.fudsSurvived).padStart(3, '0')}
                </p>
                <p className="font-mono text-[11px] text-[#9ca3af]">
                  {u.badgeEmoji} {u.score}/100
                </p>
                {won && (
                  <span className="mt-2 rounded bg-[#22c55e] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0b0c0e]">
                    WINNER
                  </span>
                )}
              </Link>
            ))}
          </div>

          {/* Stat Comparison Rows */}
          <div className="space-y-2">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-3 items-center rounded-lg border border-[#242933] bg-[#111419] px-3.5 py-2.5 font-mono text-xs sm:text-sm"
              >
                <span className={`font-bold ${row.aWin ? 'text-[#4ade80]' : 'text-[#9ca3af]'}`}>
                  {row.aVal}
                </span>
                <span className="text-center text-[10px] sm:text-xs text-[#f5c518] tracking-wider">
                  {row.label}
                </span>
                <span className={`text-right font-bold ${!row.aWin ? 'text-[#4ade80]' : 'text-[#9ca3af]'}`}>
                  {row.bVal}
                </span>
              </div>
            ))}
          </div>

          {/* Verdict */}
          <div className="rounded-xl border border-[#f5c518]/40 bg-[#f5c518]/10 p-4 text-center space-y-1">
            <p className="text-lg sm:text-xl font-bold text-[#f5c518]">{vs.headline}</p>
            <p className="font-mono text-xs text-[#d1d5db]">{vs.subline}</p>
          </div>
        </div>

        <div className="hazard-tape h-2.5 w-full border-t border-black" aria-hidden="true" />
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f5c518] px-5 py-3.5 font-mono text-sm font-bold text-[#0b0c0e] hover:bg-[#ffd645] transition-colors"
        >
          <Share2 className="h-4 w-4" />
          call them out on X
        </a>

        <a
          href={pngUrl}
          download={`fuds-vs-${a.handle}-${b.handle}.png`}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#343a46] bg-[#151820] px-5 py-3.5 font-mono text-sm font-bold text-white hover:border-[#f5c518] hover:text-[#f5c518] transition-colors"
        >
          <Download className="h-4 w-4" />
          download 1v1 png
        </a>
      </div>
    </div>
  );
}

import Link from 'next/link';
import { Swords, Trophy } from 'lucide-react';
import { getToughnessLeaderboard } from '@/lib/toughness-service';

export const dynamic = 'force-dynamic';

export default function LeaderboardPage() {
  const entries = getToughnessLeaderboard();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f2ece1]/14 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#f5b700]">
            <Trophy className="h-4 w-4" /> 2026 BEAR TOUGHNESS RANKS
          </div>
          <h1 className="mt-1 font-[family-name:var(--font-anton)] text-4xl sm:text-6xl tracking-wide text-[#f2ece1]">
            CONVICTION LEADERBOARD
          </h1>
          <p className="mt-1 text-sm text-[#c5beb2]">
            Ranked by 2026 Bear Toughness Index &amp; Projected Bull Market Multiplier. Challenge anyone to a 1v1.
          </p>
        </div>

        <Link
          href="/"
          className="bg-[#d9ff00] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#070708] hover:bg-[#f5b700] transition-colors"
        >
          + test ur toughness
        </Link>
      </div>

      <div className="border border-[#f2ece1]/18 bg-[#09090b] divide-y divide-[#f2ece1]/12">
        {entries.map((entry, idx) => (
          <div
            key={entry.handle}
            className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 hover:bg-[#111115] transition-colors"
          >
            <div className="flex items-center gap-4 min-w-0">
              <span
                className={`w-8 font-[family-name:var(--font-anton)] text-3xl tabular-nums ${
                  idx === 0 ? 'text-[#d9ff00]' : idx === 1 ? 'text-[#f5b700]' : 'text-[#9e978b]'
                }`}
              >
                #{idx + 1}
              </span>

              <div className="h-12 w-12 shrink-0 overflow-hidden bg-[#070708] border border-[#f5b700]/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={entry.artPath}
                  alt={entry.tierName}
                  width={48}
                  height={48}
                  className="h-full w-full object-cover mix-blend-lighten"
                />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/u/${encodeURIComponent(entry.handle)}?skip=1`}
                    className="font-bold text-[#f2ece1] hover:text-[#d9ff00] truncate"
                  >
                    @{entry.handle}
                  </Link>
                  <span className="border border-[#f2ece1]/20 px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#9e978b]">
                    {entry.sourceMode === 'live_x' ? 'LIVE X' : 'SAMPLE'}
                  </span>
                </div>
                <p className="font-mono text-xs text-[#9e978b]">
                  {entry.tierName} · {entry.activeBearWeeks}/52 bear wks
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 sm:gap-7 ml-auto">
              <div className="text-right font-mono">
                <p className="font-[family-name:var(--font-anton)] text-2xl text-[#d9ff00] leading-none">
                  {entry.multiplierLabel}
                </p>
                <p className="text-[11px] text-[#f5b700] mt-0.5">{entry.score}/100</p>
              </div>

              <Link
                href={`/vs/0xKreko/${encodeURIComponent(entry.handle)}`}
                className="inline-flex items-center gap-1.5 border border-[#f2ece1]/20 px-3 py-1.5 font-mono text-xs font-bold uppercase text-[#f2ece1] hover:border-[#d9ff00] hover:text-[#d9ff00] transition-colors"
              >
                <Swords className="h-3.5 w-3.5" />
                1v1
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

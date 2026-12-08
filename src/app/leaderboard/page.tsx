import Link from 'next/link';
import { Swords, Trophy } from 'lucide-react';
import { getLeaderboard } from '@/lib/dossier-service';

export const dynamic = 'force-dynamic';

const RARITY_TIERS = [
  { badge: '🪳 DIAMOND COCKROACH', range: '82–100', rarity: '3.2% of CT' },
  { badge: '🪖 TRENCH VETERAN', range: '65–81', rarity: '14.8% of CT' },
  { badge: '🕯️ PART-TIME BELIEVER', range: '45–64', rarity: '31.5% of CT' },
  { badge: '🧳 BULL MARKET TOURIST', range: '22–44', rarity: '34.0% of CT' },
  { badge: '👻 GHOSTED CT', range: '0–21', rarity: '16.5% of CT' },
];

export default function LeaderboardPage() {
  const entries = getLeaderboard();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#f5c518]">
            <Trophy className="h-4 w-4" /> 2026 BEAR MARKET SURVIVORS
          </div>
          <h1 className="mt-1 font-[family-name:var(--font-anton)] text-4xl sm:text-5xl tracking-wider text-white">
            TRENCH LEADERBOARD
          </h1>
          <p className="mt-1 text-sm text-[#9ca3af]">
            ranked by survivor score &amp; total FUD waves weathered. challenge any handle to a 1v1.
          </p>
        </div>

        <Link
          href="/"
          className="rounded-xl bg-[#f5c518] px-4 py-2.5 font-mono text-xs font-bold text-[#0b0c0e] hover:bg-[#ffd645] transition-colors"
        >
          + check ur own handle
        </Link>
      </div>

      {/* Badge Rarity Distribution */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {RARITY_TIERS.map((tier) => (
          <div
            key={tier.badge}
            className="rounded-xl border border-[#262b34] bg-[#12151b] p-3 font-mono"
          >
            <p className="text-[11px] font-bold text-white leading-snug">{tier.badge}</p>
            <p className="mt-1 text-[11px] text-[#f5c518]">{tier.rarity}</p>
            <p className="text-[10px] text-[#9ca3af]">score {tier.range}</p>
          </div>
        ))}
      </div>

      {/* Leaderboard Table */}
      <div className="concrete-card overflow-hidden rounded-2xl border border-[#2c323d]">
        <div className="hazard-tape h-2.5 w-full border-b border-black" aria-hidden="true" />

        <div className="divide-y divide-[#222730]">
          {entries.map((entry, idx) => (
            <div
              key={entry.handle}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 hover:bg-[#161a22] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`w-7 font-[family-name:var(--font-anton)] text-2xl tabular-nums ${
                    idx === 0 ? 'text-[#f5c518]' : idx === 1 ? 'text-[#e5e7eb]' : 'text-[#9ca3af]'
                  }`}
                >
                  #{idx + 1}
                </span>

                {entry.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={entry.avatarUrl}
                    alt={`@${entry.handle}`}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-lg border border-[#f5c518] object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#343a46] bg-[#1a1e26] font-[family-name:var(--font-anton)] text-base text-[#f5c518]">
                    {entry.handle.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/u/${encodeURIComponent(entry.handle)}?skip=1`}
                      className="font-bold text-white hover:text-[#f5c518] truncate"
                    >
                      @{entry.handle}
                    </Link>
                    {entry.isDemo && (
                      <span className="rounded bg-[#f5c518]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#f5c518]">
                        EXAMPLE
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-[11px] text-[#9ca3af]">
                    {entry.badgeEmoji} {entry.badge} · LVL {entry.level}/5
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 sm:gap-6 ml-auto">
                <div className="text-right font-mono">
                  <p className="text-sm font-bold text-[#f5c518]">{entry.fudsSurvived} fuds</p>
                  <p className="text-xs text-[#d1d5db]">{entry.score}/100</p>
                </div>

                <Link
                  href={`/vs/0xKreko/${encodeURIComponent(entry.handle)}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#343a46] bg-[#181c23] px-2.5 py-1.5 font-mono text-xs text-[#e5e7eb] hover:border-[#f5c518] hover:text-[#f5c518] transition-colors"
                >
                  <Swords className="h-3.5 w-3.5" />
                  vs
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

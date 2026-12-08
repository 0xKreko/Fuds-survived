import Link from 'next/link';
import { Flame, ShieldAlert, Swords, Trophy } from 'lucide-react';
import { getDemoDossier } from '@/lib/demo-data';
import { getFngHistory } from '@/lib/fng';
import { hasLiveXApiKey } from '@/lib/x-api';
import { DossierCard } from '@/components/DossierCard';
import { HandleSearchForm } from '@/components/HandleSearchForm';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [{ points: fngPoints }] = await Promise.all([getFngHistory()]);
  const latestFng = fngPoints[fngPoints.length - 1] ?? {
    date: '2026-12-08',
    value: 14,
    classification: 'Extreme Fear',
  };
  const previewDossier = getDemoDossier('0xKreko');
  const liveMode = hasLiveXApiKey();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-14 space-y-12 sm:space-y-16">
      {/* Live Trench Status Ticker */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2a303b] bg-[#111419] px-4 py-2.5 font-mono text-xs">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-2 w-2 rounded-full bg-[#ff3b30] animate-pulse" aria-hidden="true" />
          <span className="text-[#d1d5db]">
            FEAR &amp; GREED INDEX:{' '}
            <strong className="text-[#ff6961]">
              {latestFng.value} ({latestFng.classification.toUpperCase()})
            </strong>
          </span>
        </div>
        <span className="text-[#9ca3af]">
          {liveMode ? 'LIVE X API v2 CONNECTED' : 'DEMO MODE ACTIVE · EXAMPLE DATA'}
        </span>
      </div>

      {/* Hero Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#f5c518]/40 bg-[#f5c518]/10 px-3 py-1 font-mono text-xs font-bold text-[#f5c518]">
            <span>🪳 2026 BEAR MARKET EVIDENCE WALL</span>
          </div>

          <h1 className="font-[family-name:var(--font-anton)] text-5xl sm:text-6xl lg:text-7xl leading-[0.98] tracking-wide text-white">
            HOW MANY <span className="text-[#f5c518]">FUDS</span> DID U ACTUALLY SURVIVE?
          </h1>

          <p className="max-w-xl text-base sm:text-lg text-[#c7cdd6] leading-relaxed">
            type your X handle to pull your 2026 bear-market survival dossier: split-flap FUD counter,
            top crashes weathered, your most unhinged <strong className="text-white">Exhibit A rage post</strong>,
            and a screenshot-ready card built to mog your mutuals.
          </p>

          <HandleSearchForm />

          {/* Value Props */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="rounded-xl border border-[#262b34] bg-[#12151b] p-3.5">
              <ShieldAlert className="h-4 w-4 text-[#f5c518]" />
              <p className="mt-2 font-mono text-xs font-bold text-white">FUD LOG &amp; TOP CRASHES</p>
              <p className="mt-1 text-xs text-[#9ca3af]">
                matched against 2026 F&amp;G dips &amp; curated CT FUD waves.
              </p>
            </div>
            <div className="rounded-xl border border-[#262b34] bg-[#12151b] p-3.5">
              <Flame className="h-4 w-4 text-[#ff6961]" />
              <p className="mt-2 font-mono text-xs font-bold text-white">EXHIBIT A + ROAST MODE</p>
              <p className="mt-1 text-xs text-[#9ca3af]">
                surfaces your funniest crashout (swap or redact before sharing).
              </p>
            </div>
            <div className="rounded-xl border border-[#262b34] bg-[#12151b] p-3.5">
              <Swords className="h-4 w-4 text-[#4ade80]" />
              <p className="mt-2 font-mono text-xs font-bold text-white">1V1 TRENCH SHOWDOWN</p>
              <p className="mt-1 text-xs text-[#9ca3af]">
                tag the mutual who panic-sold and settle the score with a VS card.
              </p>
            </div>
          </div>
        </div>

        {/* Live Preview Card */}
        <div className="lg:col-span-5">
          <DossierCard
            dossier={previewDossier}
            tone="flex"
            hideRage={false}
            rageIdx={0}
            compact
          />
          <div className="mt-3 flex items-center justify-between px-1 font-mono text-xs text-[#9ca3af]">
            <span>preview: @0xKreko (example data)</span>
            <Link
              href="/u/0xKreko"
              className="text-[#f5c518] hover:underline"
            >
              open full reveal →
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom Quick Links: 1v1 & Leaderboard */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/vs/0xKreko/ct_tourist"
          className="group rounded-2xl border border-[#2a303b] bg-[#12151b] p-5 hover:border-[#f5c518] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#f5c518]">
              <Swords className="h-4 w-4" /> HEAD-TO-HEAD 1V1
            </span>
            <span className="font-mono text-xs text-[#9ca3af] group-hover:text-[#f5c518]">
              try showdown →
            </span>
          </div>
          <p className="mt-2 text-lg font-bold text-white">@0xKreko vs @ct_tourist</p>
          <p className="mt-1 text-xs text-[#9ca3af]">
            compare FUDs survived, fear streak, and build ratio side by side with a downloadable VS PNG.
          </p>
        </Link>

        <Link
          href="/leaderboard"
          className="group rounded-2xl border border-[#2a303b] bg-[#12151b] p-5 hover:border-[#22c55e] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#4ade80]">
              <Trophy className="h-4 w-4" /> TRENCH LEADERBOARD
            </span>
            <span className="font-mono text-xs text-[#9ca3af] group-hover:text-[#4ade80]">
              view rankings →
            </span>
          </div>
          <p className="mt-2 text-lg font-bold text-white">Who are the 3.2% Diamond Cockroaches?</p>
          <p className="mt-1 text-xs text-[#9ca3af]">
            browse top survivors, inspect badge rarity, and challenge anyone on the board to a 1v1.
          </p>
        </Link>
      </section>
    </div>
  );
}

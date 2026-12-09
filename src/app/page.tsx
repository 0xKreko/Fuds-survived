import Link from 'next/link';
import { ArrowUpRight, Swords, Trophy } from 'lucide-react';
import { BearStormCanvas } from '@/components/BearStormCanvas';
import { LandingHeroForm } from '@/components/LandingHeroForm';
import { getOrBuildToughnessReport } from '@/lib/toughness-service';
import { hasLiveXApiKey } from '@/lib/x-api';

export const dynamic = 'force-dynamic';

const TIER_SHOWCASE = [
  {
    name: 'IRON TITAN',
    score: '88–100',
    payoff: '30x – 50x',
    exit: 'RETIRE THE BLOODLINE',
    art: '/art/tier-titan.jpg',
    handle: '0xKreko',
    accent: 'border-[#d9ff00]/60 text-[#d9ff00]',
  },
  {
    name: 'BEAR WARLORD',
    score: '70–87',
    payoff: '14x – 29x',
    exit: 'LIFE-CHANGING BAG',
    art: '/art/tier-warlord.jpg',
    handle: 'trench_intern',
    accent: 'border-[#f5b700]/60 text-[#f5b700]',
  },
  {
    name: 'TRENCH SURVIVOR',
    score: '48–69',
    payoff: '5x – 13x',
    exit: 'NO MORE 9-TO-5',
    art: '/art/tier-survivor.jpg',
    handle: 'midcurve_dev',
    accent: 'border-[#f2ece1]/30 text-[#f2ece1]',
  },
  {
    name: 'PAPER TOURIST',
    score: '0–47',
    payoff: '0.4x – 4x',
    exit: 'EXIT LIQUIDITY',
    art: '/art/tier-tourist.jpg',
    handle: 'ct_tourist',
    accent: 'border-[#e11d2e]/60 text-[#ff6b78]',
  },
];

export default async function HomePage() {
  const sampleHero = await getOrBuildToughnessReport('0xKreko');
  const liveMode = hasLiveXApiKey();

  return (
    <div className="relative overflow-hidden">
      {/* HERO SECTION — Full-bleed Obsidian Editorial Poster + 60fps Canvas */}
      <section className="relative border-b border-[#f2ece1]/12">
        <BearStormCanvas mode="hybrid" />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2.5 border border-[#f5b700]/40 bg-[#070708]/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em]">
                <span className="h-2 w-2 bg-[#e11d2e] animate-pulse" aria-hidden="true" />
                <span className="text-[#f5b700]">
                  {liveMode
                    ? 'LIVE X API v2 CONNECTED'
                    : '2026 BEAR CHECK · INSTANT CALIBRATOR + SAMPLE ARCHETYPES'}
                </span>
              </div>

              <h1 className="font-[family-name:var(--font-anton)] text-6xl sm:text-7xl lg:text-[86px] leading-[0.92] tracking-[0.02em] text-[#f2ece1] uppercase">
                HOW TOUGH ARE U ON{' '}
                <span className="text-[#e11d2e]">BEAR</span>{' '}
                <span className="text-[#d9ff00]">MARKET?</span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-[#c5beb2] leading-relaxed">
                We measure how consistently you stayed active on CT during the 2026 bear market —
                and calculate your{' '}
                <strong className="text-[#f2ece1] font-semibold">
                  Projected Bull Market Payoff
                </strong>{' '}
                when the cycle flips.
              </p>

              <LandingHeroForm />

              {/* Crystal-Clear 3-Step Formula Strip (Instant 3-second clarity) */}
              <div className="grid grid-cols-3 border border-[#f2ece1]/15 bg-[#070708]/85 divide-x divide-[#f2ece1]/15 font-mono">
                <div className="p-3 sm:p-4">
                  <span className="block text-[10px] text-[#9e978b]">01 // INPUT</span>
                  <strong className="mt-1 block text-xs sm:text-sm text-[#f2ece1]">
                    2026 CT GRIND
                  </strong>
                  <span className="hidden sm:block mt-0.5 text-[11px] text-[#9e978b]">
                    weeks active, red-day grit &amp; streak
                  </span>
                </div>
                <div className="p-3 sm:p-4">
                  <span className="block text-[10px] text-[#f5b700]">02 // SCORE</span>
                  <strong className="mt-1 block text-xs sm:text-sm text-[#f5b700]">
                    TOUGHNESS /100
                  </strong>
                  <span className="hidden sm:block mt-0.5 text-[11px] text-[#9e978b]">
                    unlocks your collectible tier art
                  </span>
                </div>
                <div className="p-3 sm:p-4">
                  <span className="block text-[10px] text-[#d9ff00]">03 // PAYOFF</span>
                  <strong className="mt-1 block text-xs sm:text-sm text-[#d9ff00]">
                    0.4x → 50x BULL
                  </strong>
                  <span className="hidden sm:block mt-0.5 text-[11px] text-[#9e978b]">
                    projected bag if u don&apos;t fold
                  </span>
                </div>
              </div>
            </div>

            {/* Right Editorial Poster Artwork Column */}
            <div className="lg:col-span-5">
              <div className="relative border border-[#f2ece1]/20 bg-[#070708] overflow-hidden shadow-[0_32px_100px_rgba(0,0,0,0.9)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/art/hero-bear-bull.jpg"
                  alt="Molten gold bull breaking out of an obsidian bear skull"
                  width={720}
                  height={900}
                  fetchPriority="high"
                  className="w-full h-auto object-cover mix-blend-lighten"
                />

                {/* Editorial Floating Specimen Tag */}
                <Link
                  href="/u/0xKreko"
                  className="group absolute bottom-3 left-3 right-3 flex items-center justify-between border border-[#f5b700]/70 bg-[#070708]/92 px-4 py-3 backdrop-blur-sm hover:border-[#d9ff00] transition-colors"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#f5b700]">
                      SPECIMEN // @{sampleHero.handle}
                    </p>
                    <p className="font-[family-name:var(--font-anton)] text-xl sm:text-2xl tracking-wide text-[#f2ece1]">
                      {sampleHero.score}/100 {sampleHero.tierName}{' '}
                      <span className="text-[#d9ff00]">· {sampleHero.bullProjection.multiplierLabel}</span>
                    </p>
                  </div>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center bg-[#d9ff00] text-[#070708] group-hover:bg-[#f5b700] transition-colors">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KINETIC EDITORIAL TICKER */}
      <div className="overflow-hidden border-b border-[#f2ece1]/12 bg-[#d9ff00] py-2.5 text-[#070708]">
        <div className="flex w-max animate-marquee whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.22em]">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="mx-6">
              BEAR CONSISTENCY = BULL BAG SIZE ✦ IRON TITAN 38.0X ✦ STAY CONSISTENT OR STAY EXIT LIQUIDITY ✦
            </span>
          ))}
        </div>
      </div>

      {/* COLLECTIBLE TIER GALLERY (Visual Proof of What You Unlock) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f5b700]">
              THE 4 BEAR-TO-BULL TIERS
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-anton)] text-4xl sm:text-5xl tracking-wide text-[#f2ece1]">
              WHICH COLLECTIBLE CARD WILL YOU UNLOCK?
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#9e978b]">
            Every tier unlocks bespoke obsidian artwork, a 3D foil collector card, a 4-second downloadable motion video for X, and your Bull Market Multiplier.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TIER_SHOWCASE.map((tier) => (
            <Link
              key={tier.name}
              href={`/u/${tier.handle}`}
              className={`group flex flex-col border bg-[#0a0a0c] overflow-hidden hover:-translate-y-1 transition-transform ${tier.accent}`}
            >
              <div className="relative aspect-square bg-[#070708] overflow-hidden border-b border-[#f2ece1]/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tier.art}
                  alt={tier.name}
                  width={360}
                  height={360}
                  loading="lazy"
                  className="h-full w-full object-cover mix-blend-lighten group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2.5 left-2.5 bg-[#070708]/90 border border-[#f2ece1]/20 px-2 py-0.5 font-mono text-[10px] text-[#f2ece1]">
                  SCORE {tier.score}
                </span>
              </div>
              <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="font-[family-name:var(--font-anton)] text-2xl tracking-wide text-[#f2ece1]">
                    {tier.name}
                  </p>
                  <p className="font-mono text-xs font-bold">{tier.payoff} BULL PAYOFF</p>
                </div>
                <div className="pt-2 border-t border-[#f2ece1]/10 flex items-center justify-between font-mono text-[10px] text-[#9e978b]">
                  <span>{tier.exit}</span>
                  <span className="text-[#f2ece1] group-hover:text-[#d9ff00]">VIEW →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* BOTTOM PVP & LEADERBOARD STRIP */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/vs/0xKreko/ct_tourist"
            className="group border border-[#f2ece1]/18 bg-[#0b0b0d] p-6 hover:border-[#d9ff00] transition-colors flex items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#d9ff00]">
                <Swords className="h-4 w-4" /> 1V1 BULL PAYOFF SHOWDOWN
              </span>
              <p className="font-[family-name:var(--font-anton)] text-3xl tracking-wide text-[#f2ece1]">
                @0xKreko VS @ct_tourist
              </p>
              <p className="text-xs text-[#9e978b]">
                Compare Bear Toughness &amp; Projected Bull Multiplier side-by-side.
              </p>
            </div>
            <ArrowUpRight className="h-6 w-6 shrink-0 text-[#9e978b] group-hover:text-[#d9ff00]" />
          </Link>

          <Link
            href="/leaderboard"
            className="group border border-[#f2ece1]/18 bg-[#0b0b0d] p-6 hover:border-[#f5b700] transition-colors flex items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#f5b700]">
                <Trophy className="h-4 w-4" /> CONVICTION LEADERBOARD
              </span>
              <p className="font-[family-name:var(--font-anton)] text-3xl tracking-wide text-[#f2ece1]">
                TOP 2026 BEAR SURVIVORS
              </p>
              <p className="text-xs text-[#9e978b]">
                See who is positioned for 30x–50x when liquidity rotates back.
              </p>
            </div>
            <ArrowUpRight className="h-6 w-6 shrink-0 text-[#9e978b] group-hover:text-[#f5b700]" />
          </Link>
        </div>
      </section>
    </div>
  );
}

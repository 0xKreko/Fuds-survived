'use client';

import { useEffect, useState } from 'react';
import { ToughnessReport } from '@/types/toughness';
import { BearStormCanvas } from './BearStormCanvas';

interface ForgeRevealProps {
  report: ToughnessReport;
  onComplete: () => void;
}

export function ForgeReveal({ report, onComplete }: ForgeRevealProps) {
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(2), 1400);
    const t2 = setTimeout(() => setPhase(3), 2900);
    const t3 = setTimeout(() => onComplete(), 4500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  // Smooth score count-up during Phase 2
  useEffect(() => {
    if (phase !== 2) return;
    const target = report.score;
    const steps = 22;
    let i = 0;
    const id = setInterval(() => {
      i++;
      const eased = 1 - Math.pow(1 - i / steps, 2.5);
      setCounter(Math.round(eased * target));
      if (i >= steps) {
        setCounter(target);
        clearInterval(id);
      }
    }, 45);
    return () => clearInterval(id);
  }, [phase, report.score]);

  return (
    <section
      aria-label="Cinematic bear toughness reveal"
      className="relative mx-auto max-w-2xl px-4 py-8 sm:py-14"
    >
      <div className="relative min-h-[500px] sm:min-h-[540px] flex flex-col justify-between overflow-hidden border border-[#f2ece1]/20 bg-[#070708] p-6 sm:p-10 text-center">
        <BearStormCanvas mode={phase === 1 ? 'bear' : phase === 2 ? 'hybrid' : 'bull'} />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between font-mono text-xs text-[#9e978b]">
          <span>
            {phase === 1
              ? `PRESSURE TEST // @${report.handle}`
              : phase === 2
                ? 'CALCULATING BEAR TOUGHNESS...'
                : 'BULL MARKET PAYOFF UNLOCKED'}
          </span>
          <button
            type="button"
            onClick={onComplete}
            className="border border-[#f2ece1]/25 bg-[#070708]/80 px-3 py-1 text-[#f2ece1] hover:border-[#d9ff00] hover:text-[#d9ff00] transition-colors cursor-pointer"
          >
            SKIP →
          </button>
        </div>

        {/* Center Stage */}
        <div className="relative z-10 my-auto py-8">
          {phase === 1 && (
            <div className="space-y-4 animate-slam">
              <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#ff6b78]">
                2026 BEAR MARKET STRESS SCAN
              </p>
              <p className="font-[family-name:var(--font-anton)] text-5xl sm:text-7xl tracking-wide text-[#f2ece1] leading-none">
                {report.activeBearWeeks} / 52 WEEKS
              </p>
              <p className="font-mono text-sm text-[#c5beb2]">
                active while most of CT logged off · {report.longestStreakDays}d unbroken streak
              </p>
            </div>
          )}

          {phase === 2 && (
            <div className="space-y-3 animate-slam">
              <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#f5b700]">
                BEAR TOUGHNESS INDEX
              </p>
              <div className="relative inline-flex items-baseline justify-center">
                <span className="font-[family-name:var(--font-anton)] text-8xl sm:text-9xl leading-none text-[#f2ece1] tabular-nums">
                  {counter}
                </span>
                <span className="font-mono text-2xl text-[#9e978b] ml-2">/100</span>
              </div>
              <p className="font-[family-name:var(--font-anton)] text-3xl tracking-widest text-[#d9ff00]">
                {report.tierName}
              </p>
            </div>
          )}

          {phase === 3 && (
            <div className="space-y-5 animate-slam">
              <div className="mx-auto relative h-40 w-40 sm:h-44 sm:w-44 border border-[#f5b700]/60 bg-[#070708]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={report.artPath}
                  alt={report.tierName}
                  width={176}
                  height={176}
                  className="h-full w-full object-cover mix-blend-lighten"
                />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#f5b700]">
                  PROJECTED BULL MARKET PAYOFF
                </p>
                <p className="mt-1 font-[family-name:var(--font-anton)] text-6xl sm:text-7xl leading-none text-[#d9ff00]">
                  {report.bullProjection.multiplierLabel}
                </p>
                <p className="mt-2 font-mono text-xs text-[#f2ece1]">
                  $10K → {report.bullProjection.projectedFrom10kLabel} · {report.bullProjection.exitTier}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Progress Strip */}
        <div className="relative z-10 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`h-1 transition-all duration-300 ${
                phase >= step ? 'bg-[#d9ff00]' : 'bg-[#f2ece1]/15'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

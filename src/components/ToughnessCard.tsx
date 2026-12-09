'use client';

import { useRef, useState } from 'react';
import { CardTone, ToughnessReport } from '@/types/toughness';

interface ToughnessCardProps {
  report: ToughnessReport;
  tone: CardTone;
  hideReceipt?: boolean;
  receiptIdx?: number;
  interactiveTilt?: boolean;
  compact?: boolean;
  domainLabel?: string;
}

export function ToughnessCard({
  report,
  tone,
  hideReceipt = false,
  receiptIdx = 0,
  interactiveTilt = true,
  compact = false,
  domainLabel = 'fuds-survived.vercel.app',
}: ToughnessCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!interactiveTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 9;
    const rx = (0.5 - py) * 7;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      hovering: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  const safeReceiptIdx =
    report.receipts.length > 0 ? Math.abs(receiptIdx) % report.receipts.length : 0;
  const receipt = !hideReceipt ? report.receipts[safeReceiptIdx] ?? null : null;

  const headline = tone === 'roast' ? report.headlineRoast : report.headlineFlex;
  const verdict = tone === 'roast' ? report.verdictRoast : report.verdictFlex;
  const isHighTier = report.score >= 70;

  const pillarRows = [
    { label: 'BEAR CONSISTENCY', val: report.pillars.consistency, max: 30 },
    { label: 'RED-DAY GRIT', val: report.pillars.redDayGrit, max: 25 },
    { label: 'CONVICTION STREAK', val: report.pillars.streak, max: 25 },
    { label: 'BUILDER SIGNAL', val: report.pillars.builderSignal, max: 20 },
  ];

  return (
    <div style={{ perspective: '1200px' }}>
      <article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label={`Bear Market Toughness Card for @${report.handle}`}
        style={
          {
            transform: interactiveTilt
              ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
              : undefined,
            transition: tilt.hovering ? 'transform 80ms ease-out' : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
            '--glare-x': `${tilt.gx}%`,
            '--glare-y': `${tilt.gy}%`,
          } as React.CSSProperties
        }
        className="relative overflow-hidden border border-[#f2ece1]/22 bg-[#070708] text-[#f2ece1] shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
      >
        {/* Dynamic Holographic Foil Glare */}
        <div
          className={`foil-glare pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 ${
            tilt.hovering ? 'opacity-100' : 'opacity-45'
          }`}
          aria-hidden="true"
        />

        {/* Top Molten Gold / Bear Red Bar */}
        <div
          className={`h-1.5 w-full ${
            isHighTier
              ? 'bg-gradient-to-r from-[#e11d2e] via-[#f5b700] to-[#d9ff00]'
              : 'bg-gradient-to-r from-[#e11d2e] via-[#9e978b] to-[#f5b700]'
          }`}
          aria-hidden="true"
        />

        <div className={compact ? 'p-4 sm:p-5 space-y-4 relative z-10' : 'p-5 sm:p-7 space-y-5 relative z-10'}>
          {/* Editorial Top Strip: Identity + Transparent Data Source */}
          <div className="flex items-start justify-between gap-3 border-b border-[#f2ece1]/12 pb-3.5">
            <div className="flex items-center gap-3 min-w-0">
              {report.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={report.avatarUrl}
                  alt={`@${report.handle}`}
                  width={52}
                  height={52}
                  className="h-12 w-12 shrink-0 border border-[#f5b700] object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#f5b700] bg-[#121215] font-[family-name:var(--font-anton)] text-xl text-[#d9ff00]">
                  {report.handle.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-lg sm:text-xl font-bold tracking-tight text-[#f2ece1]">
                  @{report.handle}
                </p>
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#9e978b] truncate">
                  {report.sourceLabel}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1 shrink-0 font-mono text-[10px] uppercase tracking-wider">
              <span
                className={`px-2 py-0.5 font-bold ${
                  tone === 'roast'
                    ? 'bg-[#e11d2e] text-white'
                    : 'bg-[#d9ff00] text-[#070708]'
                }`}
              >
                {tone === 'roast' ? 'ROAST' : 'FLEX'}
              </span>
              <span className="text-[#9e978b]">{report.tierRank}</span>
            </div>
          </div>

          {/* Hero Centerpiece: Bespoke Tier Art + Massive Score + Tier Name */}
          <div className="grid grid-cols-12 gap-4 items-center">
            <div className="col-span-5 relative aspect-square overflow-hidden bg-[#070708] border border-[#f2ece1]/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={report.artPath}
                alt={`${report.tierName} emblem`}
                width={320}
                height={320}
                className="h-full w-full object-cover mix-blend-lighten scale-[1.03]"
              />
            </div>

            <div className="col-span-7 space-y-1.5">
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#f5b700]">
                2026 BEAR TOUGHNESS
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="font-[family-name:var(--font-anton)] text-6xl sm:text-7xl leading-none tracking-tight text-[#f2ece1] tabular-nums">
                  {report.score}
                </span>
                <span className="font-mono text-lg text-[#9e978b]">/100</span>
              </div>
              <p className="font-[family-name:var(--font-anton)] text-2xl sm:text-3xl tracking-[0.06em] text-[#d9ff00] leading-none pt-1">
                {report.tierName}
              </p>
              <p className="font-mono text-[11px] text-[#9e978b]">
                {report.activeBearWeeks}/52 bear wks · {report.longestStreakDays}d streak
              </p>
            </div>
          </div>

          {/* THE HOOK: Projected Bull Market Payoff Block */}
          <div className="relative border-2 border-[#f5b700] bg-gradient-to-br from-[#f5b700]/16 via-[#0d0c09] to-[#d9ff00]/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f5b700]">
                  PROJECTED BULL PAYOFF (IF CONSISTENT)
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-[family-name:var(--font-anton)] text-4xl sm:text-5xl leading-none text-[#d9ff00] tabular-nums">
                    {report.bullProjection.multiplierLabel}
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-bold text-[#f2ece1]">
                    $10K → {report.bullProjection.projectedFrom10kLabel}
                  </span>
                </div>
              </div>

              <div className="border border-[#d9ff00]/50 bg-[#070708]/80 px-3 py-1.5 text-right">
                <span className="block font-mono text-[9px] tracking-[0.18em] text-[#9e978b]">
                  EXIT FORECAST
                </span>
                <span className="font-[family-name:var(--font-anton)] text-base sm:text-lg tracking-wider text-[#f2ece1]">
                  {report.bullProjection.exitTier}
                </span>
              </div>
            </div>
          </div>

          {/* 4 Crystal-Clear Toughness Pillars */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            {pillarRows.map((p) => {
              const pct = Math.round((p.val / p.max) * 100);
              return (
                <div key={p.label} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px]">
                    <span className="text-[#c5beb2]">{p.label}</span>
                    <strong className="text-[#f2ece1]">
                      {p.val}/{p.max}
                    </strong>
                  </div>
                  <div className="h-1.5 w-full bg-[#f2ece1]/12 overflow-hidden">
                    <div
                      className={`h-full ${
                        pct >= 70
                          ? 'bg-[#d9ff00]'
                          : pct >= 40
                            ? 'bg-[#f5b700]'
                            : 'bg-[#e11d2e]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Optional Bear Receipt (Live X / Demo Archetypes) */}
          {!compact && receipt && (
            <div className="border-l-2 border-[#e11d2e] bg-[#120c0d] px-3.5 py-3 space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em]">
                <span className="font-bold text-[#ff6b78]">
                  {receipt.kind === 'toughest_post'
                    ? `PROOF U DIDN'T FOLD // ${receipt.tag}`
                    : `BEAR MELTDOWN // ${receipt.tag}`}
                </span>
                <span className="text-[#9e978b]">
                  {receipt.date} · F&amp;G {receipt.fngOnDay}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium leading-snug text-[#f2ece1]">
                “{receipt.text}”
              </p>
            </div>
          )}

          {/* Badges Strip */}
          {!compact && report.badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {report.badges.map((b) => (
                <span
                  key={b.id}
                  title={b.desc}
                  className="border border-[#f2ece1]/20 bg-[#121215] px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-[#f5b700]"
                >
                  ★ {b.label}
                </span>
              ))}
            </div>
          )}

          {/* Verdict & Punchline */}
          <div className="space-y-1 pt-1">
            <p className="text-base sm:text-lg font-bold text-[#d9ff00] leading-snug">
              “{headline}”
            </p>
            <p className="text-xs sm:text-sm text-[#c5beb2] leading-relaxed">
              {verdict}
            </p>
          </div>

          {/* Editorial Footer Strip */}
          <div className="flex items-center justify-between border-t border-[#f2ece1]/12 pt-3 font-mono text-[10px] sm:text-[11px] text-[#9e978b]">
            <span>HOW TOUGH ARE U ON BEAR MARKET?</span>
            <span className="font-bold text-[#d9ff00]">{domainLabel}</span>
          </div>
        </div>
      </article>
    </div>
  );
}

'use client';

import { CardTone, Dossier } from '@/types/dossier';
import { SplitFlapCounter } from './SplitFlapCounter';
import { ChalkTallies } from './ChalkTallies';

interface DossierCardProps {
  dossier: Dossier;
  tone: CardTone;
  hideRage: boolean;
  rageIdx: number;
  animateCounter?: boolean;
  compact?: boolean;
  domainLabel?: string;
}

export function DossierCard({
  dossier,
  tone,
  hideRage,
  rageIdx,
  animateCounter = false,
  compact = false,
  domainLabel = 'fudssurvived.xyz',
}: DossierCardProps) {
  const safeIdx =
    dossier.rageExhibits.length > 0
      ? Math.abs(rageIdx) % dossier.rageExhibits.length
      : 0;
  const ragePost = !hideRage ? dossier.rageExhibits[safeIdx] ?? null : null;
  const verdict = tone === 'roast' ? dossier.verdictRoast : dossier.verdictFlex;
  const punchline = tone === 'roast' ? dossier.punchlineRoast : dossier.punchlineFlex;

  return (
    <article
      className="concrete-card relative overflow-hidden rounded-2xl border border-[#2c323d] text-[#f5f5f0]"
      aria-label={`FUDS SURVIVED dossier card for @${dossier.handle}`}
    >
      {/* Top Hazard Tape */}
      <div className="hazard-tape h-3.5 w-full border-b border-black" aria-hidden="true" />

      <div className={compact ? 'p-4 sm:p-5 space-y-4' : 'p-5 sm:p-7 space-y-5'}>
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {dossier.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={dossier.avatarUrl}
                alt={`@${dossier.handle} avatar`}
                width={56}
                height={56}
                className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-xl border-2 border-[#f5c518] object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-xl border-2 border-[#f5c518] bg-[#1c2028] font-[family-name:var(--font-anton)] text-xl text-[#f5c518]">
                {dossier.handle.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-lg sm:text-xl font-bold text-white">
                @{dossier.handle}
              </p>
              <p className="font-mono text-[11px] sm:text-xs text-[#9ca3af] truncate">
                CASE #{dossier.score} · {dossier.bearWindowLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[10px] sm:text-[11px] font-bold tracking-wider ${
                tone === 'roast'
                  ? 'border-[#ff3b30] bg-[#ff3b30]/10 text-[#ff6961]'
                  : 'border-[#22c55e] bg-[#22c55e]/10 text-[#4ade80]'
              }`}
            >
              {tone === 'roast' ? 'ROAST MODE' : 'FLEX MODE'}
            </span>
            {dossier.isDemo && (
              <span className="rounded bg-[#f5c518] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#0b0c0e]">
                EXAMPLE DATA
              </span>
            )}
          </div>
        </div>

        {/* Honest Data Notice (for empty/protected/non-English edge cases) */}
        {dossier.dataStatus !== 'live' && dossier.dataStatus !== 'demo' && dossier.dataNotice && (
          <div className="rounded-lg border border-[#f5c518]/40 bg-[#f5c518]/10 px-3.5 py-2.5 font-mono text-xs text-[#f5c518]">
            ⚠ {dossier.dataNotice}
          </div>
        )}

        {/* Hero Split-Flap Counter + Rotated Ink Stamp */}
        <div className="relative rounded-xl border border-[#2a303b] bg-[#0e1015] p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div>
              <SplitFlapCounter
                value={dossier.fudsSurvived}
                animate={animateCounter}
                size={compact ? 'md' : 'lg'}
              />
              <p className="mt-2 font-[family-name:var(--font-anton)] text-2xl sm:text-3xl tracking-[0.14em] text-[#f5c518]">
                FUDS SURVIVED
              </p>
              <div className="mt-2">
                <ChalkTallies count={dossier.fudsSurvived} />
              </div>
            </div>

            {/* Rotated Ink Stamp */}
            <div className="animate-stamp self-start sm:self-center rounded-xl border-[3px] border-[#22c55e] bg-[#22c55e]/10 px-4 py-3 text-center shadow-[0_0_24px_rgba(34,197,94,0.12)] sm:w-52">
              <p className="font-mono text-[10px] font-bold tracking-widest text-[#4ade80]">
                FUD-PROOF // LVL {dossier.level}/5
              </p>
              <p className="mt-1 font-[family-name:var(--font-anton)] text-xl sm:text-2xl leading-tight tracking-wide text-white">
                {dossier.badgeEmoji} {dossier.badge}
              </p>
              <p className="mt-1 font-mono text-xs font-bold text-[#f5c518]">
                {dossier.score}/100 · TOP {dossier.rarityPct}%
              </p>
            </div>
          </div>
        </div>

        {/* FUD LOG Evidence Tags */}
        <div>
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] tracking-widest text-[#9ca3af]">
            <span>FUD LOG // EVIDENCE TAGS</span>
            <span>FEAR STREAK: {dossier.longestFearStreakDays}D</span>
          </div>
          {dossier.fudLog.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {dossier.fudLog.map((tag) => (
                <span
                  key={tag.category}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#343a46] bg-[#191d24] px-2.5 py-1.5 font-mono text-xs text-[#e5e7eb]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f5c518]" aria-hidden="true" />
                  <span>{tag.label}</span>
                  <strong className="text-[#f5c518]">×{tag.count}</strong>
                </span>
              ))}
            </div>
          ) : (
            <p className="font-mono text-xs text-[#9ca3af]">
              no fud wave tags recorded on public timeline.
            </p>
          )}
        </div>

        {/* Top FUDs Survived */}
        {!compact && dossier.topFuds.length > 0 && (
          <div>
            <p className="mb-2 font-mono text-[11px] tracking-widest text-[#9ca3af]">
              TOP FUDS SURVIVED
            </p>
            <div className="space-y-2">
              {dossier.topFuds.map((ev, idx) => (
                <div
                  key={ev.eventId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border-l-[3px] border-[#f5c518] bg-[#151820] px-3 py-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs font-bold text-[#f5c518]">
                      0{idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-white truncate">
                      {ev.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="font-bold text-[#ff6961]">F&amp;G {ev.fngLow}</span>
                    <span className="rounded bg-[#222731] px-2 py-0.5 text-[#d1d5db]">
                      {ev.reaction}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Exhibit A — Rage Post (Hideable) */}
        <div className="rounded-xl border-2 border-[#ff3b30]/80 bg-[#191114] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold tracking-widest text-[#ff6961]">
              EXHIBIT A // {ragePost ? ragePost.tag : 'REDACTED BY DEFENDANT'}
            </span>
            {ragePost && (
              <span className="font-mono text-[11px] text-[#9ca3af]">
                {ragePost.date} · F&amp;G {ragePost.fngOnDay}
              </span>
            )}
          </div>

          {ragePost ? (
            <div className="mt-2 space-y-2">
              <p className="text-sm sm:text-base font-medium leading-snug text-white">
                “{ragePost.text}”
              </p>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#9ca3af]">
                <span>♥ {ragePost.likes}</span>
                <span>💬 {ragePost.replies}</span>
                <span>↻ {ragePost.retweets}</span>
                <span className="ml-auto font-bold text-[#ff6961]">
                  RAGE {ragePost.intensityScore}/100
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-2 font-mono text-xs text-[#9ca3af]">
              [██████████████████████] — redacted by user before sharing
            </p>
          )}
        </div>

        {/* Secret Easter-Egg Badges */}
        {!compact && dossier.secretBadges.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {dossier.secretBadges.map((b) => (
              <div
                key={b.id}
                title={`${b.description} (top ${b.rarityPct}%)`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#f5c518]/40 bg-[#f5c518]/10 px-3 py-1 font-mono text-[11px] text-[#f5c518]"
              >
                <span>{b.icon}</span>
                <span className="font-bold">{b.label}</span>
                <span className="text-[#d1d5db]">· {b.rarityPct}%</span>
              </div>
            ))}
          </div>
        )}

        {/* Reactions Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#262b34] bg-[#101319] px-3.5 py-2.5 font-mono text-xs text-[#d1d5db]">
          <span>
            fudded back <strong className="text-white">{dossier.reactions.fuddedBack}</strong>
          </span>
          <span className="text-[#4b5563]" aria-hidden="true">·</span>
          <span>
            ignored &amp; built <strong className="text-[#4ade80]">{dossier.reactions.ignoredAndBuilt}</strong>
          </span>
          <span className="text-[#4b5563]" aria-hidden="true">·</span>
          <span>
            panic posted <strong className="text-[#ff6961]">{dossier.reactions.panicPosted}</strong>
          </span>
        </div>

        {/* Punchline + Verdict */}
        <div className="space-y-1">
          <p className="text-base sm:text-lg font-bold text-[#f5c518]">
            “{punchline}”
          </p>
          <p className="text-xs sm:text-sm text-[#d1d5db] leading-relaxed">
            {verdict}
          </p>
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-between border-t border-[#262b34] pt-3 font-mono text-[11px] text-[#9ca3af]">
          <span>2026 bear trenches</span>
          <span className="font-bold text-[#f5c518]">count ur fuds → {domainLabel}</span>
        </div>
      </div>

      {/* Bottom Hazard Tape */}
      <div className="hazard-tape h-2.5 w-full border-t border-black" aria-hidden="true" />
    </article>
  );
}

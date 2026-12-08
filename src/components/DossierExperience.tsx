'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Flame,
  RefreshCw,
  RotateCcw,
  Share2,
  Shield,
  Swords,
} from 'lucide-react';
import { CardTone, Dossier } from '@/types/dossier';
import { buildXShareIntent, sanitizeHandle } from '@/lib/share';
import { DossierCard } from './DossierCard';
import { SplitFlapCounter } from './SplitFlapCounter';
import { SurvivalTimeline } from './SurvivalTimeline';

interface DossierExperienceProps {
  dossier: Dossier;
  initialSkipReveal?: boolean;
}

export function DossierExperience({
  dossier,
  initialSkipReveal = false,
}: DossierExperienceProps) {
  const router = useRouter();
  const [beat, setBeat] = useState<1 | 2 | 3>(initialSkipReveal ? 3 : 1);
  const [tone, setTone] = useState<CardTone>('flex');
  const [hideRage, setHideRage] = useState(false);
  const [rageIdx, setRageIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [mutualInput, setMutualInput] = useState('');

  // Auto-advance the 3-beat screen-recordable reveal
  useEffect(() => {
    if (beat === 1) {
      const t = setTimeout(() => setBeat(2), 1850);
      return () => clearTimeout(t);
    }
    if (beat === 2) {
      const t = setTimeout(() => setBeat(3), 1750);
      return () => clearTimeout(t);
    }
  }, [beat]);

  const cardQuery = new URLSearchParams({
    mode: tone,
    hideRage: hideRage ? '1' : '0',
    rageIdx: String(rageIdx),
  }).toString();

  const feedPngUrl = `/api/card/${encodeURIComponent(dossier.handle)}?format=feed&download=1&${cardQuery}`;
  const storyPngUrl = `/api/card/${encodeURIComponent(dossier.handle)}?format=story&download=1&${cardQuery}`;
  const shareUrl = buildXShareIntent({
    dossier,
    tone,
    siteUrl: typeof window !== 'undefined' ? window.location.origin : undefined,
  });

  const handleCopyLink = async () => {
    try {
      const url = typeof window !== 'undefined' ? window.location.href : '';
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleLaunchVersus = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeHandle(mutualInput);
    if (!clean) return;
    router.push(`/vs/${encodeURIComponent(dossier.handle)}/${encodeURIComponent(clean)}`);
  };

  const mutualShareUrl = sanitizeHandle(mutualInput)
    ? buildXShareIntent({
        dossier,
        tone,
        challengeMutual: mutualInput,
        siteUrl: typeof window !== 'undefined' ? window.location.origin : undefined,
      })
    : null;

  // --- BEAT 1 & BEAT 2: Screen-Recordable Unsealing Sequence ---
  if (beat < 3) {
    const topRage = dossier.rageExhibits[0];
    return (
      <section
        className="mx-auto max-w-xl px-4 py-10 sm:py-16"
        aria-label="Dossier unsealing reveal"
      >
        <div className="concrete-card relative overflow-hidden rounded-2xl border border-[#2c323d] p-6 sm:p-8 text-center">
          <div className="hazard-tape absolute inset-x-0 top-0 h-3" aria-hidden="true" />

          <div className="mt-2 flex items-center justify-between font-mono text-xs text-[#9ca3af]">
            <span>UNSEALING CASE // @{dossier.handle}</span>
            <button
              type="button"
              onClick={() => setBeat(3)}
              className="rounded border border-[#343a46] bg-[#181c23] px-2.5 py-1 text-[#f5f5f0] hover:border-[#f5c518] hover:text-[#f5c518] transition-colors cursor-pointer"
            >
              skip →
            </button>
          </div>

          {beat === 1 ? (
            <div className="py-12 space-y-6">
              <p className="font-mono text-xs tracking-[0.2em] text-[#ff6961] uppercase">
                scanning 2026 bear trenches · lowest f&amp;g: {dossier.worstDaySurvived.fng}
              </p>
              <div className="flex justify-center">
                <SplitFlapCounter value={dossier.fudsSurvived} animate size="lg" />
              </div>
              <p className="font-[family-name:var(--font-anton)] text-4xl tracking-[0.14em] text-[#f5c518]">
                FUDS SURVIVED
              </p>
              <p className="font-mono text-xs text-[#9ca3af]">
                longest fear streak: {dossier.longestFearStreakDays} days
              </p>
            </div>
          ) : (
            <div className="py-8 space-y-5 text-left">
              <p className="font-mono text-xs tracking-widest text-[#f5c518] text-center">
                EVIDENCE RECOVERED FROM TIMELINE
              </p>
              {dossier.topFuds.slice(0, 2).map((ev) => (
                <div
                  key={ev.eventId}
                  className="flex items-center justify-between rounded-lg border-l-4 border-[#f5c518] bg-[#151820] px-3.5 py-2.5"
                >
                  <span className="text-sm font-bold text-white">{ev.title}</span>
                  <span className="font-mono text-xs text-[#ff6961]">F&amp;G {ev.fngLow}</span>
                </div>
              ))}
              {topRage && (
                <div className="rounded-xl border-2 border-[#ff3b30] bg-[#1a1114] p-4">
                  <p className="font-mono text-[11px] font-bold text-[#ff6961]">
                    EXHIBIT A // {topRage.tag}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">“{topRage.text}”</p>
                </div>
              )}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setBeat(3)}
                  className="rounded-lg bg-[#f5c518] px-5 py-2 font-mono text-xs font-bold text-[#0b0c0e] hover:bg-[#ffd645] transition-colors cursor-pointer"
                >
                  STAMP FINAL DOSSIER →
                </button>
              </div>
            </div>
          )}

          {/* Progress Dots */}
          <div className="mt-4 flex items-center justify-center gap-2">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`h-1.5 rounded-full transition-all ${
                  beat === step ? 'w-8 bg-[#f5c518]' : 'w-2 bg-[#343a46]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // --- BEAT 3: Full Interactive Dossier + Controls ---
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-10 space-y-6">
      {/* Demo Mode Banner */}
      {dossier.isDemo && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f5c518]/40 bg-[#f5c518]/10 px-4 py-2.5 font-mono text-xs text-[#f5c518]">
          <span>⚡ {dossier.dataNotice || 'EXAMPLE DATA — running in Demo Mode (no X API key configured).'}</span>
        </div>
      )}

      {/* Tone + Exhibit Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2a303b] bg-[#12151b] p-2.5">
        {/* Flex vs Roast Toggle */}
        <div className="inline-flex rounded-lg bg-[#0b0c0e] p-1 border border-[#262b34]" role="group" aria-label="Card tone mode">
          <button
            type="button"
            onClick={() => setTone('flex')}
            aria-pressed={tone === 'flex'}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
              tone === 'flex'
                ? 'bg-[#22c55e] text-[#0b0c0e]'
                : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            flex mode
          </button>
          <button
            type="button"
            onClick={() => setTone('roast')}
            aria-pressed={tone === 'roast'}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
              tone === 'roast'
                ? 'bg-[#ff3b30] text-white'
                : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            roast mode
          </button>
        </div>

        {/* Rage Post Swap + Hide + Replay */}
        <div className="flex flex-wrap items-center gap-1.5">
          {dossier.rageExhibits.length > 1 && !hideRage && (
            <button
              type="button"
              onClick={() => setRageIdx((i) => (i + 1) % dossier.rageExhibits.length)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#343a46] bg-[#181c23] px-2.5 py-1.5 font-mono text-xs text-[#d1d5db] hover:border-[#f5c518] hover:text-[#f5c518] transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              swap rage ({(rageIdx % dossier.rageExhibits.length) + 1}/{dossier.rageExhibits.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setHideRage((h) => !h)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#343a46] bg-[#181c23] px-2.5 py-1.5 font-mono text-xs text-[#d1d5db] hover:border-[#ff6961] hover:text-[#ff6961] transition-colors cursor-pointer"
          >
            {hideRage ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {hideRage ? 'show rage post' : 'redact rage'}
          </button>
          <button
            type="button"
            onClick={() => setBeat(1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#343a46] bg-[#181c23] px-2.5 py-1.5 font-mono text-xs text-[#d1d5db] hover:border-[#f5c518] hover:text-[#f5c518] transition-colors cursor-pointer"
            title="Replay screen-recordable reveal"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            replay
          </button>
        </div>
      </div>

      {/* Main Screenshot-Ready Dossier Card */}
      <DossierCard
        dossier={dossier}
        tone={tone}
        hideRage={hideRage}
        rageIdx={rageIdx}
        animateCounter={false}
      />

      {/* Primary Share & PNG Export Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f5c518] px-5 py-3.5 font-mono text-sm font-bold text-[#0b0c0e] shadow-[0_6px_24px_rgba(245,197,24,0.28)] hover:bg-[#ffd645] transition-colors"
        >
          <Share2 className="h-4 w-4" />
          post card to X
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#343a46] bg-[#151820] px-5 py-3.5 font-mono text-sm font-bold text-white hover:border-[#f5c518] hover:text-[#f5c518] transition-colors cursor-pointer"
        >
          {copied ? <Check className="h-4 w-4 text-[#4ade80]" /> : <Copy className="h-4 w-4" />}
          {copied ? 'link copied!' : 'copy dossier link'}
        </button>

        <a
          href={feedPngUrl}
          download={`fuds-survived-${dossier.handle}-feed.png`}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#343a46] bg-[#151820] px-4 py-3 font-mono text-xs font-bold text-[#e5e7eb] hover:border-[#f5c518] hover:text-[#f5c518] transition-colors"
        >
          <Download className="h-4 w-4" />
          download feed png (1080×1350)
        </a>

        <a
          href={storyPngUrl}
          download={`fuds-survived-${dossier.handle}-story.png`}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#343a46] bg-[#151820] px-4 py-3 font-mono text-xs font-bold text-[#e5e7eb] hover:border-[#f5c518] hover:text-[#f5c518] transition-colors"
        >
          <Download className="h-4 w-4" />
          download story png (1080×1920)
        </a>
      </div>

      {/* Tag a Mutual who Panic-Sold -> 1v1 Versus Launcher */}
      <div className="rounded-xl border border-[#2c323d] bg-[#12151b] p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#f5c518]">
          <Swords className="h-4 w-4" />
          <span>challenge the mutual who panic-sold</span>
        </div>
        <p className="text-xs sm:text-sm text-[#9ca3af]">
          drop a friend&apos;s X handle to generate a head-to-head trench showdown card and call them out.
        </p>
        <form onSubmit={handleLaunchVersus} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-[#9ca3af]">
              @
            </span>
            <input
              type="text"
              value={mutualInput}
              onChange={(e) => setMutualInput(e.target.value)}
              placeholder="ct_tourist"
              aria-label="Mutual X handle to challenge"
              className="w-full rounded-lg border border-[#343a46] bg-[#0b0c0e] py-2.5 pl-8 pr-3 font-mono text-sm text-white placeholder-[#6b7280] focus:border-[#f5c518] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#22c55e] px-4 py-2.5 font-mono text-xs font-bold text-[#0b0c0e] hover:bg-[#4ade80] transition-colors cursor-pointer"
          >
            run 1v1 card →
          </button>
          {mutualShareUrl && (
            <a
              href={mutualShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-[#f5c518] px-4 py-2.5 font-mono text-xs font-bold text-[#f5c518] hover:bg-[#f5c518]/10 transition-colors"
            >
              tag on X
            </a>
          )}
        </form>
      </div>

      {/* Transparent Score Breakdown */}
      <div className="rounded-xl border border-[#2a303b] bg-[#111419] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#f5c518]">
            survivor score breakdown ({dossier.score}/100)
          </h2>
          <span className="font-mono text-[11px] text-[#9ca3af]">
            {dossier.postsAnalyzed} posts analyzed
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
          {[
            { label: 'fear-day consistency', val: dossier.breakdown.consistency, max: 30 },
            { label: 'longest fear streak', val: dossier.breakdown.streak, max: 25 },
            { label: 'fear engagement vs base', val: dossier.breakdown.engagement, max: 20 },
            { label: 'build vs cope ratio', val: dossier.breakdown.buildVsCope, max: 15 },
            { label: `worst day bonus (f&g ${dossier.worstDaySurvived.fng})`, val: dossier.breakdown.worstDayBonus, max: 10 },
          ].map((row) => (
            <div key={row.label} className="rounded-lg border border-[#222730] bg-[#151820] p-2.5">
              <div className="flex justify-between text-[#d1d5db]">
                <span>{row.label}</span>
                <strong className="text-[#f5c518]">
                  {row.val}/{row.max}
                </strong>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#242933]">
                <div
                  className="h-full rounded-full bg-[#f5c518]"
                  style={{ width: `${Math.round((row.val / row.max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive 2026 Survival Timeline */}
      <SurvivalTimeline points={dossier.timeline} />
    </div>
  );
}

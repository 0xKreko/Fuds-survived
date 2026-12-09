'use client';

import { useState } from 'react';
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
import { CardTone, ToughnessReport } from '@/types/toughness';
import { encodeCalibrationParams } from '@/lib/toughness-engine';
import { buildXShareIntent, sanitizeHandle } from '@/lib/share';
import { BearCalibrator } from './BearCalibrator';
import { BullCompoundingChart } from './BullCompoundingChart';
import { ForgeReveal } from './ForgeReveal';
import { MotionVideoExporter } from './MotionVideoExporter';
import { ToughnessCard } from './ToughnessCard';

interface ToughnessExperienceProps {
  report: ToughnessReport;
  initialSkipReveal?: boolean;
}

export function ToughnessExperience({
  report,
  initialSkipReveal = false,
}: ToughnessExperienceProps) {
  const router = useRouter();
  const [revealed, setRevealed] = useState(initialSkipReveal);
  const [tone, setTone] = useState<CardTone>('flex');
  const [hideReceipt, setHideReceipt] = useState(false);
  const [receiptIdx, setReceiptIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [mutualInput, setMutualInput] = useState('');

  if (!revealed) {
    return <ForgeReveal report={report} onComplete={() => setRevealed(true)} />;
  }

  const calQs =
    report.sourceMode === 'calibrated' && report.calibration
      ? `&${encodeCalibrationParams(report.calibration)}`
      : '';

  const baseCardParams = `mode=${tone}&hideReceipt=${hideReceipt ? '1' : '0'}&receiptIdx=${receiptIdx}${calQs}`;
  const feedPngUrl = `/api/card/${encodeURIComponent(report.handle)}?format=feed&download=1&${baseCardParams}`;
  const storyPngUrl = `/api/card/${encodeURIComponent(report.handle)}?format=story&download=1&${baseCardParams}`;

  const shareUrl = buildXShareIntent({
    report,
    tone,
    siteUrl: typeof window !== 'undefined' ? window.location.origin : undefined,
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleLaunchVersus = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeHandle(mutualInput);
    if (!clean) return;
    const calSuffix =
      report.sourceMode === 'calibrated' && report.calibration
        ? `?${encodeCalibrationParams(report.calibration)}`
        : '';
    router.push(
      `/vs/${encodeURIComponent(report.handle)}/${encodeURIComponent(clean)}${calSuffix}`
    );
  };

  const mutualShareUrl = sanitizeHandle(mutualInput)
    ? buildXShareIntent({
        report,
        tone,
        challengeMutual: mutualInput,
        siteUrl: typeof window !== 'undefined' ? window.location.origin : undefined,
      })
    : null;

  const defaultCal = report.calibration ?? {
    activeWeeks: report.activeBearWeeks,
    redDayGrit: Math.round((report.pillars.redDayGrit / 25) * 100),
    longestStreakDays: report.longestStreakDays,
    builderSignal: Math.round((report.pillars.builderSignal / 20) * 100),
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Transparent Data Explanation Strip (Zero Confusion!) */}
      <div className="border-l-2 border-[#f5b700] bg-[#101013] px-4 py-3 font-mono text-xs text-[#c5beb2]">
        <strong className="text-[#f5b700] uppercase">{report.sourceLabel}:</strong>{' '}
        {report.sourceExplanation}
      </div>

      {/* Controls Bar: Flex/Roast + Receipt + Replay */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border border-[#f2ece1]/15 bg-[#0b0b0d] p-2.5">
        <div
          className="inline-flex border border-[#f2ece1]/15 bg-[#070708]"
          role="group"
          aria-label="Card tone"
        >
          <button
            type="button"
            onClick={() => setTone('flex')}
            aria-pressed={tone === 'flex'}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs font-bold uppercase transition-colors cursor-pointer ${
              tone === 'flex'
                ? 'bg-[#d9ff00] text-[#070708]'
                : 'text-[#9e978b] hover:text-[#f2ece1]'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            flex
          </button>
          <button
            type="button"
            onClick={() => setTone('roast')}
            aria-pressed={tone === 'roast'}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs font-bold uppercase transition-colors cursor-pointer ${
              tone === 'roast'
                ? 'bg-[#e11d2e] text-white'
                : 'text-[#9e978b] hover:text-[#f2ece1]'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            roast
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {report.receipts.length > 1 && !hideReceipt && (
            <button
              type="button"
              onClick={() => setReceiptIdx((i) => (i + 1) % report.receipts.length)}
              className="inline-flex items-center gap-1.5 border border-[#f2ece1]/20 px-3 py-2 font-mono text-xs text-[#f2ece1] hover:border-[#d9ff00] hover:text-[#d9ff00] transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              swap receipt ({(receiptIdx % report.receipts.length) + 1}/{report.receipts.length})
            </button>
          )}
          {report.receipts.length > 0 && (
            <button
              type="button"
              onClick={() => setHideReceipt((h) => !h)}
              className="inline-flex items-center gap-1.5 border border-[#f2ece1]/20 px-3 py-2 font-mono text-xs text-[#f2ece1] hover:border-[#e11d2e] hover:text-[#ff6b78] transition-colors cursor-pointer"
            >
              {hideReceipt ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {hideReceipt ? 'show receipt' : 'hide receipt'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setRevealed(false)}
            className="inline-flex items-center gap-1.5 border border-[#f2ece1]/20 px-3 py-2 font-mono text-xs text-[#f2ece1] hover:border-[#f5b700] hover:text-[#f5b700] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            replay reveal
          </button>
        </div>
      </div>

      {/* 3D Interactive Holographic Collector Card */}
      <ToughnessCard
        report={report}
        tone={tone}
        hideReceipt={hideReceipt}
        receiptIdx={receiptIdx}
        interactiveTilt
      />

      {/* Primary Share, Motion Video & PNG Exports */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#d9ff00] px-5 py-3.5 font-mono text-sm font-bold uppercase tracking-wider text-[#070708] hover:bg-[#f5b700] transition-colors"
          >
            <Share2 className="h-4 w-4" />
            post payoff card to X
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-2 border border-[#f2ece1]/25 bg-[#0e0e11] px-5 py-3.5 font-mono text-sm font-bold uppercase tracking-wider text-[#f2ece1] hover:border-[#d9ff00] hover:text-[#d9ff00] transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4 text-[#d9ff00]" /> : <Copy className="h-4 w-4" />}
            {copied ? 'link copied!' : 'copy card link'}
          </button>
        </div>

        <MotionVideoExporter report={report} tone={tone} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href={feedPngUrl}
            download={`bear-toughness-${report.handle}-feed.png`}
            className="inline-flex items-center justify-center gap-2 border border-[#f2ece1]/20 bg-[#0b0b0d] px-4 py-3 font-mono text-xs font-bold uppercase text-[#f2ece1] hover:border-[#f5b700] hover:text-[#f5b700] transition-colors"
          >
            <Download className="h-4 w-4" />
            feed png (1080×1350)
          </a>

          <a
            href={storyPngUrl}
            download={`bear-toughness-${report.handle}-story.png`}
            className="inline-flex items-center justify-center gap-2 border border-[#f2ece1]/20 bg-[#0b0b0d] px-4 py-3 font-mono text-xs font-bold uppercase text-[#f2ece1] hover:border-[#f5b700] hover:text-[#f5b700] transition-colors"
          >
            <Download className="h-4 w-4" />
            story png (1080×1920)
          </a>
        </div>
      </div>

      {/* 5-Second Bear Calibrator (Emphasized when user hasn't calibrated & X API isn't live) */}
      {report.sourceMode !== 'live_x' && (
        <BearCalibrator
          handle={report.handle}
          initial={defaultCal}
          emphasized={report.sourceMode === 'demo_archetype' && report.receipts.length === 0}
        />
      )}

      {/* Bull Market Compounding Curve */}
      <BullCompoundingChart projection={report.bullProjection} />

      {/* 1v1 Head-to-Head Mutual Callout */}
      <section className="border border-[#f2ece1]/18 bg-[#0b0b0d] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#f5b700]">
          <Swords className="h-4 w-4" />
          <span>1V1 A MUTUAL WHO FOLDED IN 2026</span>
        </div>
        <p className="text-xs sm:text-sm text-[#c5beb2]">
          Compare your Bear Toughness &amp; Projected Bull Payoff side-by-side and call them out on X.
        </p>
        <form onSubmit={handleLaunchVersus} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-[#f5b700]">
              @
            </span>
            <input
              type="text"
              value={mutualInput}
              onChange={(e) => setMutualInput(e.target.value)}
              placeholder="ct_tourist"
              aria-label="Mutual X handle to challenge"
              className="w-full border border-[#f2ece1]/25 bg-[#070708] py-2.5 pl-8 pr-3 font-mono text-sm text-[#f2ece1] placeholder-[#6b665d] focus:border-[#d9ff00] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-[#f5b700] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#070708] hover:bg-[#d9ff00] transition-colors cursor-pointer"
          >
            run 1v1 showdown →
          </button>
          {mutualShareUrl && (
            <a
              href={mutualShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center border border-[#d9ff00] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#d9ff00] hover:bg-[#d9ff00]/10 transition-colors"
            >
              tag on X
            </a>
          )}
        </form>
      </section>
    </div>
  );
}

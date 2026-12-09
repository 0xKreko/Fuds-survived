'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';
import { CalibrationInput } from '@/types/toughness';
import {
  computeBullProjection,
  computePillarsFromCalibration,
  encodeCalibrationParams,
  getTierMeta,
} from '@/lib/toughness-engine';

interface BearCalibratorProps {
  handle: string;
  initial: CalibrationInput;
  emphasized?: boolean;
}

const PRESETS: Array<{ label: string; cal: CalibrationInput }> = [
  { label: 'TOUCHED GRASS', cal: { activeWeeks: 6, redDayGrit: 12, longestStreakDays: 4, builderSignal: 18 } },
  { label: 'PART-TIME', cal: { activeWeeks: 22, redDayGrit: 42, longestStreakDays: 14, builderSignal: 45 } },
  { label: 'LOCKED IN', cal: { activeWeeks: 40, redDayGrit: 76, longestStreakDays: 38, builderSignal: 74 } },
  { label: 'PSYCHOPATH', cal: { activeWeeks: 50, redDayGrit: 95, longestStreakDays: 72, builderSignal: 92 } },
];

export function BearCalibrator({
  handle,
  initial,
  emphasized = false,
}: BearCalibratorProps) {
  const router = useRouter();
  const [cal, setCal] = useState<CalibrationInput>(initial);

  const { pillars } = computePillarsFromCalibration(cal);
  const tier = getTierMeta(pillars.total);
  const proj = computeBullProjection(pillars.total);

  const applyCalibration = (nextCal: CalibrationInput = cal) => {
    const qs = encodeCalibrationParams(nextCal);
    router.push(`/u/${encodeURIComponent(handle)}?skip=1&${qs}`);
  };

  return (
    <section
      aria-label="5-second bear market activity calibrator"
      className={`border p-5 sm:p-6 space-y-5 ${
        emphasized
          ? 'border-[#d9ff00] bg-[#10120a]'
          : 'border-[#f2ece1]/18 bg-[#0b0b0d]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#d9ff00]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            5-SECOND BEAR GRIT CALIBRATOR
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-anton)] text-2xl sm:text-3xl tracking-wide text-[#f2ece1]">
            DIAL IN YOUR REAL 2026 CT GRIND
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#c5beb2] max-w-xl">
            No X API key is connected yet, so instead of guessing fake tweets, dial in your actual 2026 bear activity below to lock in a real shareable card &amp; Bull Payoff projection.
          </p>
        </div>

        {/* Live Preview Readout */}
        <div className="border border-[#f5b700]/50 bg-[#070708] px-4 py-2.5 text-right font-mono">
          <span className="block text-[10px] text-[#9e978b]">{tier.tierName}</span>
          <span className="font-[family-name:var(--font-anton)] text-3xl text-[#d9ff00] tracking-wide">
            {pillars.total}/100 · {proj.multiplierLabel}
          </span>
        </div>
      </div>

      {/* 1-Tap Habit Presets */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setCal(p.cal)}
            className="border border-[#f2ece1]/20 bg-[#070708] px-3 py-1.5 font-mono text-[11px] font-bold text-[#f2ece1] hover:border-[#d9ff00] hover:text-[#d9ff00] transition-colors cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* 4 Transparent Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <div className="flex justify-between font-mono text-xs">
            <span className="text-[#c5beb2]">Active weeks on CT in 2026</span>
            <strong className="text-[#d9ff00]">{cal.activeWeeks} / 52 wks</strong>
          </div>
          <input
            type="range"
            min={0}
            max={52}
            value={cal.activeWeeks}
            onChange={(e) => setCal((c) => ({ ...c, activeWeeks: Number(e.target.value) }))}
            className="bear-slider w-full"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex justify-between font-mono text-xs">
            <span className="text-[#c5beb2]">Red-day grit (posting on nukes)</span>
            <strong className="text-[#d9ff00]">{cal.redDayGrit}%</strong>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={cal.redDayGrit}
            onChange={(e) => setCal((c) => ({ ...c, redDayGrit: Number(e.target.value) }))}
            className="bear-slider w-full"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex justify-between font-mono text-xs">
            <span className="text-[#c5beb2]">Longest bear streak without quitting</span>
            <strong className="text-[#d9ff00]">{cal.longestStreakDays} days</strong>
          </div>
          <input
            type="range"
            min={0}
            max={90}
            value={cal.longestStreakDays}
            onChange={(e) => setCal((c) => ({ ...c, longestStreakDays: Number(e.target.value) }))}
            className="bear-slider w-full"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex justify-between font-mono text-xs">
            <span className="text-[#c5beb2]">Shipping / alpha vs panic-posting</span>
            <strong className="text-[#d9ff00]">{cal.builderSignal}%</strong>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={cal.builderSignal}
            onChange={(e) => setCal((c) => ({ ...c, builderSignal: Number(e.target.value) }))}
            className="bear-slider w-full"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="font-mono text-[11px] text-[#9e978b]">
          Locks into your shareable URL, PNG downloads, and 1v1 showdown.
        </p>
        <button
          type="button"
          onClick={() => applyCalibration(cal)}
          className="bg-[#d9ff00] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#070708] hover:bg-[#f5b700] transition-colors cursor-pointer"
        >
          LOCK MY REAL CARD →
        </button>
      </div>
    </section>
  );
}

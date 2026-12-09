import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, Share2, Swords } from 'lucide-react';
import { getOrBuildToughnessReport } from '@/lib/toughness-service';
import {
  compareReports,
  encodeCalibrationParams,
  parseCalibrationParams,
} from '@/lib/toughness-engine';
import { buildVersusShareIntent, sanitizeHandle } from '@/lib/share';

export const dynamic = 'force-dynamic';

type SearchParamRecord = { [key: string]: string | string[] | undefined };

function toURLSearchParams(sp: SearchParamRecord): URLSearchParams {
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === 'string') out.set(k, v);
  }
  return out;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ userA: string; userB: string }>;
  searchParams: Promise<SearchParamRecord>;
}): Promise<Metadata> {
  const { userA, userB } = await params;
  const sp = toURLSearchParams(await searchParams);
  const calA = parseCalibrationParams(sp);
  const a = sanitizeHandle(userA) || '0xKreko';
  const b = sanitizeHandle(userB) || 'ct_tourist';
  const [da, db] = await Promise.all([
    getOrBuildToughnessReport(a, calA),
    getOrBuildToughnessReport(b),
  ]);
  const vs = compareReports(da, db);
  const calQs =
    da.sourceMode === 'calibrated' && da.calibration
      ? `?${encodeCalibrationParams(da.calibration)}`
      : '';
  const ogUrl = `/api/og/vs/${encodeURIComponent(da.handle)}/${encodeURIComponent(db.handle)}${calQs}`;

  return {
    title: `@${da.handle} vs @${db.handle} — Bear Toughness 1v1`,
    description: `${vs.headline} ${vs.subline}`,
    openGraph: {
      title: vs.headline,
      description: vs.subline,
      images: [{ url: ogUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: vs.headline,
      description: vs.subline,
      images: [ogUrl],
    },
  };
}

export default async function VersusPage({
  params,
  searchParams,
}: {
  params: Promise<{ userA: string; userB: string }>;
  searchParams: Promise<SearchParamRecord>;
}) {
  const { userA, userB } = await params;
  const sp = toURLSearchParams(await searchParams);
  const calA = parseCalibrationParams(sp);

  const [a, b] = await Promise.all([
    getOrBuildToughnessReport(userA, calA),
    getOrBuildToughnessReport(userB),
  ]);
  const vs = compareReports(a, b);
  const shareUrl = buildVersusShareIntent(vs);
  const calQs =
    a.sourceMode === 'calibrated' && a.calibration
      ? `&${encodeCalibrationParams(a.calibration)}`
      : '';
  const pngUrl = `/api/card/vs/${encodeURIComponent(a.handle)}/${encodeURIComponent(b.handle)}?download=1${calQs}`;

  const rows = [
    {
      label: 'BEAR TOUGHNESS',
      aVal: `${a.score}/100`,
      bVal: `${b.score}/100`,
      aWin: a.score >= b.score,
    },
    {
      label: 'BULL MULTIPLIER',
      aVal: a.bullProjection.multiplierLabel,
      bVal: b.bullProjection.multiplierLabel,
      aWin: a.bullProjection.multiplier >= b.bullProjection.multiplier,
    },
    {
      label: '$10K BULL PROJECTION',
      aVal: a.bullProjection.projectedFrom10kLabel,
      bVal: b.bullProjection.projectedFrom10kLabel,
      aWin: a.bullProjection.projectedFrom10k >= b.bullProjection.projectedFrom10k,
    },
    {
      label: 'ACTIVE BEAR WEEKS',
      aVal: `${a.activeBearWeeks}/52`,
      bVal: `${b.activeBearWeeks}/52`,
      aWin: a.activeBearWeeks >= b.activeBearWeeks,
    },
    {
      label: 'CONVICTION STREAK',
      aVal: `${a.longestStreakDays}d`,
      bVal: `${b.longestStreakDays}d`,
      aWin: a.longestStreakDays >= b.longestStreakDays,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="border border-[#f2ece1]/22 bg-[#070708] overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
        <div
          className="h-1.5 w-full bg-gradient-to-r from-[#e11d2e] via-[#f5b700] to-[#d9ff00]"
          aria-hidden="true"
        />

        <div className="p-5 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 font-[family-name:var(--font-anton)] text-2xl sm:text-3xl tracking-wider text-[#d9ff00]">
              <Swords className="h-6 w-6" />
              <span>BEAR TOUGHNESS // 1V1 SHOWDOWN</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9e978b]">
              2026 CT CONVICTION
            </span>
          </div>

          {/* Fighter Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            {[
              { u: a, won: vs.winner === 'A' },
              { u: b, won: vs.winner === 'B' },
            ].map(({ u, won }) => (
              <Link
                key={u.handle}
                href={`/u/${encodeURIComponent(u.handle)}?skip=1`}
                className={`flex flex-col items-center border-2 p-4 sm:p-5 text-center transition-colors ${
                  won
                    ? 'border-[#d9ff00] bg-[#d9ff00]/8'
                    : 'border-[#f2ece1]/15 bg-[#0c0c0f] hover:border-[#f5b700]'
                }`}
              >
                <div className="h-24 w-24 sm:h-32 sm:w-32 overflow-hidden bg-[#070708] border border-[#f5b700]/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={u.artPath}
                    alt={u.tierName}
                    width={128}
                    height={128}
                    className="h-full w-full object-cover mix-blend-lighten"
                  />
                </div>
                <p className="mt-3 text-sm sm:text-lg font-bold text-[#f2ece1] truncate max-w-full">
                  @{u.handle}
                </p>
                <p className="mt-1 font-[family-name:var(--font-anton)] text-4xl sm:text-5xl text-[#d9ff00] leading-none">
                  {u.bullProjection.multiplierLabel}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#f5b700]">
                  {u.score}/100 · {u.tierName}
                </p>
                <span
                  className={`mt-3 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    won
                      ? 'bg-[#d9ff00] text-[#070708]'
                      : 'border border-[#f2ece1]/20 text-[#9e978b]'
                  }`}
                >
                  {won ? 'TOUGHER SURVIVOR' : 'OUT-GRINDED'}
                </span>
              </Link>
            ))}
          </div>

          {/* Stat Comparison Rows */}
          <div className="space-y-2">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-3 items-center border border-[#f2ece1]/12 bg-[#0c0c0f] px-4 py-3 font-mono text-xs sm:text-sm"
              >
                <span className={`font-bold ${row.aWin ? 'text-[#d9ff00]' : 'text-[#9e978b]'}`}>
                  {row.aVal}
                </span>
                <span className="text-center text-[10px] sm:text-xs text-[#f5b700] tracking-wider">
                  {row.label}
                </span>
                <span className={`text-right font-bold ${!row.aWin ? 'text-[#d9ff00]' : 'text-[#9e978b]'}`}>
                  {row.bVal}
                </span>
              </div>
            ))}
          </div>

          {/* Verdict */}
          <div className="border border-[#f5b700]/50 bg-[#f5b700]/10 p-4 text-center space-y-1">
            <p className="text-lg sm:text-xl font-bold text-[#d9ff00]">{vs.headline}</p>
            <p className="font-mono text-xs text-[#f2ece1]">{vs.subline}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-[#d9ff00] px-5 py-3.5 font-mono text-sm font-bold uppercase tracking-wider text-[#070708] hover:bg-[#f5b700] transition-colors"
        >
          <Share2 className="h-4 w-4" />
          call them out on X
        </a>

        <a
          href={pngUrl}
          download={`bear-toughness-vs-${a.handle}-${b.handle}.png`}
          className="inline-flex items-center justify-center gap-2 border border-[#f2ece1]/25 bg-[#0e0e11] px-5 py-3.5 font-mono text-sm font-bold uppercase tracking-wider text-[#f2ece1] hover:border-[#d9ff00] hover:text-[#d9ff00] transition-colors"
        >
          <Download className="h-4 w-4" />
          download 1v1 png
        </a>
      </div>
    </div>
  );
}

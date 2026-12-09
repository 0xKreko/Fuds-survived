import type { Metadata } from 'next';
import { getOrBuildToughnessReport } from '@/lib/toughness-service';
import { encodeCalibrationParams, parseCalibrationParams } from '@/lib/toughness-engine';
import { sanitizeHandle } from '@/lib/share';
import { ToughnessExperience } from '@/components/ToughnessExperience';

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
  params: Promise<{ handle: string }>;
  searchParams: Promise<SearchParamRecord>;
}): Promise<Metadata> {
  const { handle: raw } = await params;
  const sp = toURLSearchParams(await searchParams);
  const handle = sanitizeHandle(raw) || '0xKreko';
  const cal = parseCalibrationParams(sp);
  const report = await getOrBuildToughnessReport(handle, cal);

  const title = `@${report.handle}: ${report.score}/100 ${report.tierName} (${report.bullProjection.multiplierLabel} Bull Payoff)`;
  const description = `${report.headlineFlex} · ${report.activeBearWeeks}/52 bear weeks · $10K → ${report.bullProjection.projectedFrom10kLabel} (${report.bullProjection.exitTier}).`;
  const calQs = report.sourceMode === 'calibrated' && report.calibration
    ? `?${encodeCalibrationParams(report.calibration)}`
    : '';
  const ogUrl = `/api/og/${encodeURIComponent(report.handle)}${calQs}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default async function UserToughnessPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<SearchParamRecord>;
}) {
  const { handle } = await params;
  const sp = toURLSearchParams(await searchParams);
  const cal = parseCalibrationParams(sp);
  const report = await getOrBuildToughnessReport(handle, cal);

  return (
    <ToughnessExperience
      report={report}
      initialSkipReveal={sp.get('skip') === '1'}
    />
  );
}

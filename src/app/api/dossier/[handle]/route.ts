import { NextRequest, NextResponse } from 'next/server';
import { parseCalibrationParams } from '@/lib/toughness-engine';
import { getOrBuildToughnessReport } from '@/lib/toughness-service';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ handle: string }> }
) {
  const { handle } = await context.params;
  const { searchParams } = new URL(req.url);
  const calibration = parseCalibrationParams(searchParams);
  const report = await getOrBuildToughnessReport(handle, calibration);

  return NextResponse.json(report, {
    headers: {
      'Cache-Control': calibration
        ? 'public, max-age=60, s-maxage=300'
        : 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}

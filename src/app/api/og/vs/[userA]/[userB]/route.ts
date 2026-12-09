import { NextRequest } from 'next/server';
import { getOrBuildToughnessReport } from '@/lib/toughness-service';
import { compareReports, parseCalibrationParams } from '@/lib/toughness-engine';
import { renderVersusToughnessImage } from '@/lib/card-renderer';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ userA: string; userB: string }> }
) {
  const { userA, userB } = await context.params;
  const { searchParams } = new URL(req.url);
  const calA = parseCalibrationParams(searchParams);

  const [a, b] = await Promise.all([
    getOrBuildToughnessReport(userA, calA),
    getOrBuildToughnessReport(userB),
  ]);
  const vs = compareReports(a, b);
  return renderVersusToughnessImage({ vs, format: 'og' });
}

import { NextRequest } from 'next/server';
import { getOrBuildToughnessReport } from '@/lib/toughness-service';
import { parseCalibrationParams } from '@/lib/toughness-engine';
import { renderToughnessImage } from '@/lib/card-renderer';
import { CardTone } from '@/types/toughness';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ handle: string }> }
) {
  const { handle } = await context.params;
  const { searchParams } = new URL(req.url);
  const tone: CardTone = searchParams.get('mode') === 'roast' ? 'roast' : 'flex';
  const hideReceipt = searchParams.get('hideReceipt') === '1';
  const receiptIdx = Number(searchParams.get('receiptIdx')) || 0;
  const cal = parseCalibrationParams(searchParams);

  const report = await getOrBuildToughnessReport(handle, cal);
  return renderToughnessImage({
    report,
    format: 'og',
    tone,
    hideReceipt,
    receiptIdx,
  });
}

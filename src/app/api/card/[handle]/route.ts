import { NextRequest } from 'next/server';
import { getOrBuildToughnessReport } from '@/lib/toughness-service';
import { parseCalibrationParams } from '@/lib/toughness-engine';
import { CardFormat, renderToughnessImage } from '@/lib/card-renderer';
import { CardTone } from '@/types/toughness';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ handle: string }> }
) {
  const { handle } = await context.params;
  const { searchParams } = new URL(req.url);

  const rawFormat = searchParams.get('format');
  const format: CardFormat = rawFormat === 'story' ? 'story' : rawFormat === 'og' ? 'og' : 'feed';
  const tone: CardTone = searchParams.get('mode') === 'roast' ? 'roast' : 'flex';
  const hideReceipt = searchParams.get('hideReceipt') === '1';
  const receiptIdx = Number(searchParams.get('receiptIdx')) || 0;
  const download = searchParams.get('download') === '1';
  const cal = parseCalibrationParams(searchParams);

  const report = await getOrBuildToughnessReport(handle, cal);
  const res = await renderToughnessImage({
    report,
    format,
    tone,
    hideReceipt,
    receiptIdx,
  });

  if (download) {
    res.headers.set(
      'Content-Disposition',
      `attachment; filename="bear-toughness-${report.handle}-${format}-${tone}.png"`
    );
  }
  res.headers.set('Cache-Control', 'public, max-age=300');
  return res;
}

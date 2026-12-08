import { NextRequest } from 'next/server';
import { getOrBuildDossier } from '@/lib/dossier-service';
import { CardFormat, renderDossierImage } from '@/lib/card-renderer';
import { CardTone } from '@/types/dossier';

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
  const hideRage = searchParams.get('hideRage') === '1';
  const rageIdx = Number(searchParams.get('rageIdx')) || 0;
  const download = searchParams.get('download') === '1';

  const dossier = await getOrBuildDossier(handle);
  const res = await renderDossierImage({
    dossier,
    format,
    tone,
    hideRage,
    rageIdx,
  });

  if (download) {
    res.headers.set(
      'Content-Disposition',
      `attachment; filename="fuds-survived-${dossier.handle}-${format}-${tone}.png"`
    );
  }
  res.headers.set('Cache-Control', 'public, max-age=300');
  return res;
}

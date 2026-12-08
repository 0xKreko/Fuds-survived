import { NextRequest } from 'next/server';
import { getOrBuildDossier } from '@/lib/dossier-service';
import { renderDossierImage } from '@/lib/card-renderer';
import { CardTone } from '@/types/dossier';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ handle: string }> }
) {
  const { handle } = await context.params;
  const { searchParams } = new URL(req.url);
  const tone: CardTone = searchParams.get('mode') === 'roast' ? 'roast' : 'flex';
  const hideRage = searchParams.get('hideRage') === '1';
  const rageIdx = Number(searchParams.get('rageIdx')) || 0;

  const dossier = await getOrBuildDossier(handle);
  return renderDossierImage({
    dossier,
    format: 'og',
    tone,
    hideRage,
    rageIdx,
  });
}

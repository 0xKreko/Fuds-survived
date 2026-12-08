import { NextRequest } from 'next/server';
import { getOrBuildDossier } from '@/lib/dossier-service';
import { compareDossiers } from '@/lib/scoring';
import { renderVersusImage } from '@/lib/card-renderer';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ userA: string; userB: string }> }
) {
  const { userA, userB } = await context.params;
  const { searchParams } = new URL(req.url);
  const download = searchParams.get('download') === '1';

  const [a, b] = await Promise.all([getOrBuildDossier(userA), getOrBuildDossier(userB)]);
  const vs = compareDossiers(a, b);
  const res = await renderVersusImage({ vs, format: 'feed' });

  if (download) {
    res.headers.set(
      'Content-Disposition',
      `attachment; filename="fuds-vs-${a.handle}-${b.handle}.png"`
    );
  }
  return res;
}

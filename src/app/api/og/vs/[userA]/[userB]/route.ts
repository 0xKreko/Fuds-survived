import { getOrBuildDossier } from '@/lib/dossier-service';
import { compareDossiers } from '@/lib/scoring';
import { renderVersusImage } from '@/lib/card-renderer';

export const runtime = 'nodejs';

export async function GET(
  _req: Request,
  context: { params: Promise<{ userA: string; userB: string }> }
) {
  const { userA, userB } = await context.params;
  const [a, b] = await Promise.all([getOrBuildDossier(userA), getOrBuildDossier(userB)]);
  const vs = compareDossiers(a, b);
  return renderVersusImage({ vs, format: 'og' });
}

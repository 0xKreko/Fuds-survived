import { NextResponse } from 'next/server';
import { getOrBuildDossier } from '@/lib/dossier-service';

export const runtime = 'nodejs';

export async function GET(
  _req: Request,
  context: { params: Promise<{ handle: string }> }
) {
  const { handle } = await context.params;
  const dossier = await getOrBuildDossier(handle);
  return NextResponse.json(dossier, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}

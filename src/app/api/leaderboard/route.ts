import { NextResponse } from 'next/server';
import { getLeaderboard } from '@/lib/dossier-service';

export const runtime = 'nodejs';

export async function GET() {
  const entries = getLeaderboard();
  return NextResponse.json({ entries });
}

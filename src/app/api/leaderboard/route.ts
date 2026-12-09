import { NextResponse } from 'next/server';
import { getToughnessLeaderboard } from '@/lib/toughness-service';

export const runtime = 'nodejs';

export async function GET() {
  const rows = getToughnessLeaderboard();
  return NextResponse.json(rows, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}

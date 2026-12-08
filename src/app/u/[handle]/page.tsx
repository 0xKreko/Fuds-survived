import type { Metadata } from 'next';
import { getOrBuildDossier } from '@/lib/dossier-service';
import { sanitizeHandle } from '@/lib/share';
import { DossierExperience } from '@/components/DossierExperience';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle: raw } = await params;
  const handle = sanitizeHandle(raw) || '0xKreko';
  const dossier = await getOrBuildDossier(handle);

  const title = `@${dossier.handle} survived ${dossier.fudsSurvived} FUDs (${dossier.score}/100) — FUDS SURVIVED`;
  const description = `${dossier.badge} ${dossier.badgeEmoji} · "${dossier.punchlineFlex}" Count how many 2026 FUD waves you survived.`;
  const ogUrl = `/api/og/${encodeURIComponent(dossier.handle)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default async function UserDossierPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ skip?: string }>;
}) {
  const { handle } = await params;
  const sp = await searchParams;
  const dossier = await getOrBuildDossier(handle);

  return (
    <DossierExperience
      dossier={dossier}
      initialSkipReveal={sp.skip === '1'}
    />
  );
}

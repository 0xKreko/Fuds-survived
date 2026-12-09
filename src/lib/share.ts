import { CardTone, ToughnessReport, VersusReport } from '@/types/toughness';
import { encodeCalibrationParams } from './toughness-engine';

export function getSiteUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (env) return env.replace(/\/$/, '');
  return 'https://fuds-survived.vercel.app';
}

export function sanitizeHandle(input: string): string {
  return input
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9_]/g, '')
    .slice(0, 20);
}

function buildCalibrationQuerySuffix(report: ToughnessReport): string {
  if (report.sourceMode === 'calibrated' && report.calibration) {
    return `?${encodeCalibrationParams(report.calibration)}`;
  }
  return '';
}

export function buildXShareIntent(params: {
  report: ToughnessReport;
  tone: CardTone;
  siteUrl?: string;
  challengeMutual?: string;
}): string {
  const { report, tone, challengeMutual } = params;
  const base = (params.siteUrl || getSiteUrl()).replace(/\/$/, '');
  const cleanMutual = challengeMutual ? sanitizeHandle(challengeMutual) : '';
  const calSuffix = buildCalibrationQuerySuffix(report);

  let text = '';
  let url = `${base}/u/${encodeURIComponent(report.handle)}${calSuffix}`;

  if (cleanMutual) {
    url = `${base}/vs/${encodeURIComponent(report.handle)}/${encodeURIComponent(cleanMutual)}${calSuffix}`;
    text = `bear market toughness: ${report.score}/100 (${report.tierName.toLowerCase()}) -> projected ${report.bullProjection.multiplierLabel} bull payoff if i stay consistent\n\n@${cleanMutual} let's see ur bear toughness score, i know u folded 💀\n\ntest urs ↓`;
  } else if (tone === 'roast') {
    text = `${report.headlineRoast}\n\nbear market toughness: ${report.score}/100 (${report.tierName.toLowerCase()}) · ${report.bullProjection.multiplierLabel} bull payoff (${report.bullProjection.exitTier.toLowerCase()})\n\nsee how tough u are on bear market ↓`;
  } else if (report.score < 25) {
    text = `bear market toughness: ${report.score}/100 (${report.tierName.toLowerCase()}) 😭\n\nonly ${report.bullProjection.multiplierLabel} projected bull payoff unless i lock back in. check urs ↓`;
  } else {
    text = `bear market toughness: ${report.score}/100 (${report.tierName.toLowerCase()}) -> projected ${report.bullProjection.multiplierLabel} bull payoff if i stay consistent\n\n${report.activeBearWeeks}/52 bear weeks · $10k -> ${report.bullProjection.projectedFrom10kLabel} (${report.bullProjection.exitTier.toLowerCase()})\n\nhow tough are u on bear market? ↓`;
  }

  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

export function buildVersusShareIntent(
  vs: VersusReport,
  siteUrl?: string
): string {
  const base = (siteUrl || getSiteUrl()).replace(/\/$/, '');
  const calSuffix = buildCalibrationQuerySuffix(vs.userA);
  const url = `${base}/vs/${encodeURIComponent(vs.userA.handle)}/${encodeURIComponent(vs.userB.handle)}${calSuffix}`;
  const text = `${vs.headline}\n\n@${vs.userA.handle}: ${vs.userA.score}/100 (${vs.userA.bullProjection.multiplierLabel})\n@${vs.userB.handle}: ${vs.userB.score}/100 (${vs.userB.bullProjection.multiplierLabel})\n\nrun a bear market 1v1 ↓`;
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

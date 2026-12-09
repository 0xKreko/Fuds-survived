/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
import React from 'react';
import { ImageResponse } from 'next/og';
import { CardTone, ToughnessReport, VersusReport } from '@/types/toughness';
import { getOgFonts, resolveAvatarDataUri } from './og-fonts';

export type CardFormat = 'feed' | 'story' | 'og';

export async function renderToughnessImage(params: {
  report: ToughnessReport;
  format: CardFormat;
  tone: CardTone;
  hideReceipt: boolean;
  receiptIdx: number;
  domainLabel?: string;
}): Promise<ImageResponse> {
  const { report, format, tone, hideReceipt, receiptIdx } = params;
  const domain = params.domainLabel || 'fuds-survived.vercel.app';
  const fonts = getOgFonts();
  const [avatarDataUri, artDataUri] = await Promise.all([
    resolveAvatarDataUri(report.avatarUrl),
    resolveAvatarDataUri(report.artPath),
  ]);

  const headline = tone === 'roast' ? report.headlineRoast : report.headlineFlex;
  const verdict = tone === 'roast' ? report.verdictRoast : report.verdictFlex;
  const safeReceiptIdx =
    report.receipts.length > 0 ? Math.abs(receiptIdx) % report.receipts.length : 0;
  const receipt = !hideReceipt ? report.receipts[safeReceiptIdx] ?? null : null;

  const pillars = [
    { label: 'BEAR CONSISTENCY', val: report.pillars.consistency, max: 30 },
    { label: 'RED-DAY GRIT', val: report.pillars.redDayGrit, max: 25 },
    { label: 'CONVICTION STREAK', val: report.pillars.streak, max: 25 },
    { label: 'BUILDER SIGNAL', val: report.pillars.builderSignal, max: 20 },
  ];

  // --- OG WIDE FORMAT (1200 x 630) ---
  if (format === 'og') {
    return new ImageResponse(
      (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            height: '100%',
            background: '#070708',
            color: '#F2ECE1',
            fontFamily: 'Space Grotesk',
          }}
        >
          <div
            style={{
              display: 'flex',
              height: 10,
              width: '100%',
              background: 'linear-gradient(90deg, #E11D2E 0%, #F5B700 55%, #D9FF00 100%)',
            }}
          />
          <div
            style={{
              display: 'flex',
              flex: 1,
              padding: '38px 50px',
              justifyContent: 'space-between',
              gap: 40,
            }}
          >
            {/* Left: Bespoke Tier Artwork + Identity */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 390 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {avatarDataUri ? (
                  <img
                    src={avatarDataUri}
                    width={62}
                    height={62}
                    style={{ border: '2px solid #F5B700', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      width: 62,
                      height: 62,
                      background: '#121215',
                      border: '2px solid #F5B700',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'Anton',
                      fontSize: 30,
                      color: '#D9FF00',
                    }}
                  >
                    {report.handle.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 30, fontWeight: 700 }}>@{report.handle}</span>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 13, color: '#9E978B' }}>
                    {report.sourceLabel}
                  </span>
                </div>
              </div>

              {artDataUri && (
                <div
                  style={{
                    display: 'flex',
                    width: 360,
                    height: 360,
                    border: '1px solid rgba(242,236,225,0.16)',
                    overflow: 'hidden',
                  }}
                >
                  <img src={artDataUri} width={360} height={360} style={{ objectFit: 'cover' }} />
                </div>
              )}

              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 14, color: '#9E978B' }}>
                HOW TOUGH ARE U ON BEAR MARKET?
              </span>
            </div>

            {/* Right: Score + Bull Payoff Hero + Verdict */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 15, color: '#F5B700', letterSpacing: 2 }}>
                    2026 BEAR TOUGHNESS INDEX
                  </span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
                    <span style={{ fontFamily: 'Anton', fontSize: 120, lineHeight: 0.92, color: '#F2ECE1' }}>
                      {report.score}
                    </span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 28, color: '#9E978B' }}>/100</span>
                  </div>
                  <span style={{ fontFamily: 'Anton', fontSize: 44, color: '#D9FF00', letterSpacing: 2, marginTop: 6 }}>
                    {report.tierName}
                  </span>
                </div>

                <span
                  style={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: 14,
                    fontWeight: 700,
                    padding: '6px 12px',
                    background: '#D9FF00',
                    color: '#070708',
                  }}
                >
                  {report.tierRank}
                </span>
              </div>

              {/* Bull Payoff Box */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: '3px solid #F5B700',
                  background: 'rgba(245, 183, 0, 0.12)',
                  padding: '18px 22px',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 13, color: '#F5B700', letterSpacing: 1.5 }}>
                    PROJECTED BULL PAYOFF (IF CONSISTENT)
                  </span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 6 }}>
                    <span style={{ fontFamily: 'Anton', fontSize: 64, lineHeight: 1, color: '#D9FF00' }}>
                      {report.bullProjection.multiplierLabel}
                    </span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 20, fontWeight: 700, color: '#F2ECE1' }}>
                      $10K -&gt; {report.bullProjection.projectedFrom10kLabel}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    border: '1px solid rgba(217,255,0,0.45)',
                    background: '#070708',
                    padding: '10px 14px',
                    flexShrink: 0,
                  }}
                >
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#9E978B' }}>
                    EXIT FORECAST
                  </span>
                  <span style={{ fontFamily: 'Anton', fontSize: 22, color: '#F2ECE1', letterSpacing: 1 }}>
                    {report.bullProjection.exitTier}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 21, fontWeight: 700, color: '#D9FF00' }}>
                  “{headline}”
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, fontWeight: 700, color: '#F5B700' }}>
                  {domain}
                </span>
              </div>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630, fonts }
    );
  }

  // --- FEED (1080 x 1350) & STORY (1080 x 1920) ---
  const isStory = format === 'story';
  const width = 1080;
  const height = isStory ? 1920 : 1350;

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          background: '#070708',
          color: '#F2ECE1',
          fontFamily: 'Space Grotesk',
        }}
      >
        <div
          style={{
            display: 'flex',
            height: isStory ? 16 : 12,
            width: '100%',
            background: 'linear-gradient(90deg, #E11D2E 0%, #F5B700 52%, #D9FF00 100%)',
          }}
        />

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            padding: isStory ? '58px 60px 52px' : '42px 54px 36px',
            justifyContent: 'space-between',
          }}
        >
          {/* Editorial Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid rgba(242,236,225,0.16)',
              paddingBottom: 24,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              {avatarDataUri ? (
                <img
                  src={avatarDataUri}
                  width={isStory ? 92 : 76}
                  height={isStory ? 92 : 76}
                  style={{ border: '2px solid #F5B700', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    display: 'flex',
                    width: isStory ? 92 : 76,
                    height: isStory ? 92 : 76,
                    background: '#121215',
                    border: '2px solid #F5B700',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'Anton',
                    fontSize: 38,
                    color: '#D9FF00',
                  }}
                >
                  {report.handle.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: isStory ? 42 : 34, fontWeight: 700 }}>
                  @{report.handle}
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, color: '#9E978B', marginTop: 4 }}>
                  {report.sourceLabel}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              <span
                style={{
                  fontFamily: 'JetBrains Mono',
                  fontSize: 16,
                  fontWeight: 700,
                  background: tone === 'roast' ? '#E11D2E' : '#D9FF00',
                  color: tone === 'roast' ? '#FFFFFF' : '#070708',
                  padding: '5px 14px',
                }}
              >
                {tone === 'roast' ? 'ROAST MODE' : 'FLEX MODE'}
              </span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 15, color: '#9E978B' }}>
                {report.tierRank}
              </span>
            </div>
          </div>

          {/* Centerpiece: Bespoke Tier Artwork + Massive Toughness Score */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 38, marginTop: isStory ? 24 : 10 }}>
            {artDataUri && (
              <div
                style={{
                  display: 'flex',
                  width: isStory ? 410 : 350,
                  height: isStory ? 410 : 350,
                  border: '1px solid rgba(242,236,225,0.16)',
                  background: '#070708',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={artDataUri}
                  width={isStory ? 410 : 350}
                  height={isStory ? 410 : 350}
                  style={{ objectFit: 'cover' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 18, color: '#F5B700', letterSpacing: 3 }}>
                2026 BEAR TOUGHNESS
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 6 }}>
                <span
                  style={{
                    fontFamily: 'Anton',
                    fontSize: isStory ? 168 : 148,
                    lineHeight: 0.9,
                    color: '#F2ECE1',
                  }}
                >
                  {report.score}
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 36, color: '#9E978B' }}>
                  /100
                </span>
              </div>
              <span
                style={{
                  fontFamily: 'Anton',
                  fontSize: isStory ? 60 : 50,
                  letterSpacing: 2,
                  color: '#D9FF00',
                  marginTop: 12,
                  lineHeight: 1,
                }}
              >
                {report.tierName}
              </span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 18, color: '#9E978B', marginTop: 14 }}>
                {report.activeBearWeeks}/52 BEAR WKS  ·  {report.longestStreakDays}D STREAK
              </span>
            </div>
          </div>

          {/* BULL MARKET PAYOFF HERO BOX */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              border: '3px solid #F5B700',
              background: 'rgba(245, 183, 0, 0.13)',
              padding: isStory ? '36px 34px' : '26px 30px',
              marginTop: isStory ? 28 : 14,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, color: '#F5B700', letterSpacing: 2.5 }}>
                PROJECTED BULL PAYOFF (IF CONSISTENT)
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 8 }}>
                <span
                  style={{
                    fontFamily: 'Anton',
                    fontSize: isStory ? 108 : 88,
                    lineHeight: 0.95,
                    color: '#D9FF00',
                  }}
                >
                  {report.bullProjection.multiplierLabel}
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: isStory ? 30 : 25, fontWeight: 700, color: '#F2ECE1' }}>
                  $10K -&gt; {report.bullProjection.projectedFrom10kLabel}
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                border: '1px solid rgba(217,255,0,0.5)',
                background: '#070708',
                padding: '14px 20px',
              }}
            >
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 13, color: '#9E978B', letterSpacing: 2 }}>
                EXIT FORECAST
              </span>
              <span style={{ fontFamily: 'Anton', fontSize: isStory ? 34 : 28, color: '#F2ECE1', letterSpacing: 1, marginTop: 4 }}>
                {report.bullProjection.exitTier}
              </span>
            </div>
          </div>

          {/* 4 Pillar Bars */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: isStory ? 28 : 14 }}>
            {pillars.map((p) => {
              const pct = Math.round((p.val / p.max) * 100);
              const barColor = pct >= 70 ? '#D9FF00' : pct >= 40 ? '#F5B700' : '#E11D2E';
              return (
                <div
                  key={p.label}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '48%',
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontFamily: 'JetBrains Mono',
                      fontSize: isStory ? 19 : 16,
                    }}
                  >
                    <span style={{ color: '#C5BEB2' }}>{p.label}</span>
                    <span style={{ color: '#F2ECE1', fontWeight: 700 }}>
                      {p.val}/{p.max}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      width: '100%',
                      height: isStory ? 12 : 10,
                      background: 'rgba(242,236,225,0.14)',
                    }}
                  >
                    <div style={{ display: 'flex', width: `${pct}%`, height: '100%', background: barColor }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Optional Bear Receipt */}
          {receipt && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                borderLeft: '4px solid #E11D2E',
                background: '#130C0D',
                padding: isStory ? '26px 28px' : '18px 24px',
                marginTop: isStory ? 24 : 12,
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono', fontSize: 15 }}>
                <span style={{ color: '#FF6B78', fontWeight: 700 }}>
                  {receipt.kind === 'toughest_post'
                    ? `PROOF U DIDN'T FOLD // ${receipt.tag}`
                    : `BEAR MELTDOWN // ${receipt.tag}`}
                </span>
                <span style={{ color: '#9E978B' }}>
                  {receipt.date} · F&amp;G {receipt.fngOnDay}
                </span>
              </div>
              <span style={{ fontSize: isStory ? 26 : 21, color: '#F2ECE1', lineHeight: 1.35 }}>
                “{receipt.text}”
              </span>
            </div>
          )}

          {/* Verdict */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: isStory ? 24 : 10 }}>
            <span style={{ fontSize: isStory ? 34 : 26, fontWeight: 700, color: '#D9FF00' }}>
              “{headline}”
            </span>
            <span style={{ fontSize: isStory ? 24 : 19, color: '#C5BEB2', lineHeight: 1.35 }}>
              {verdict}
            </span>
          </div>

          {/* Footer CTA */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid rgba(242,236,225,0.16)',
              paddingTop: 18,
              fontFamily: 'JetBrains Mono',
              fontSize: 17,
            }}
          >
            <span style={{ color: '#9E978B' }}>HOW TOUGH ARE U ON BEAR MARKET?</span>
            <span style={{ color: '#D9FF00', fontWeight: 700 }}>{domain}</span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            height: isStory ? 14 : 10,
            width: '100%',
            background: 'linear-gradient(90deg, #E11D2E 0%, #F5B700 52%, #D9FF00 100%)',
          }}
        />
      </div>
    ),
    { width, height, fonts }
  );
}

export async function renderVersusToughnessImage(params: {
  vs: VersusReport;
  format: 'feed' | 'og';
  domainLabel?: string;
}): Promise<ImageResponse> {
  const { vs, format } = params;
  const domain = params.domainLabel || 'fuds-survived.vercel.app';
  const fonts = getOgFonts();
  const [artA, artB] = await Promise.all([
    resolveAvatarDataUri(vs.userA.artPath),
    resolveAvatarDataUri(vs.userB.artPath),
  ]);

  const isOg = format === 'og';
  const width = isOg ? 1200 : 1080;
  const height = isOg ? 630 : 1350;

  const stats = [
    { label: 'TOUGHNESS INDEX', a: `${vs.userA.score}/100`, b: `${vs.userB.score}/100`, aWin: vs.userA.score >= vs.userB.score },
    { label: 'BULL MULTIPLIER', a: vs.userA.bullProjection.multiplierLabel, b: vs.userB.bullProjection.multiplierLabel, aWin: vs.userA.bullProjection.multiplier >= vs.userB.bullProjection.multiplier },
    { label: '$10K BULL BAG', a: vs.userA.bullProjection.projectedFrom10kLabel, b: vs.userB.bullProjection.projectedFrom10kLabel, aWin: vs.userA.bullProjection.projectedFrom10k >= vs.userB.bullProjection.projectedFrom10k },
    { label: 'ACTIVE BEAR WKS', a: `${vs.userA.activeBearWeeks}/52`, b: `${vs.userB.activeBearWeeks}/52`, aWin: vs.userA.activeBearWeeks >= vs.userB.activeBearWeeks },
  ];

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          background: '#070708',
          color: '#F2ECE1',
          fontFamily: 'Space Grotesk',
        }}
      >
        <div
          style={{
            display: 'flex',
            height: isOg ? 10 : 14,
            width: '100%',
            background: 'linear-gradient(90deg, #E11D2E 0%, #F5B700 52%, #D9FF00 100%)',
          }}
        />

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            padding: isOg ? '30px 46px' : '48px 54px',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'Anton', fontSize: isOg ? 40 : 54, color: '#D9FF00', letterSpacing: 2 }}>
              BEAR TOUGHNESS // 1V1 SHOWDOWN
            </span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 15, color: '#9E978B' }}>
              2026 CT CONVICTION
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'stretch', gap: 26 }}>
            {[
              { u: vs.userA, art: artA, won: vs.winner === 'A' },
              { u: vs.userB, art: artB, won: vs.winner === 'B' },
            ].map((side, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flex: 1,
                  background: side.won ? 'rgba(217, 255, 0, 0.08)' : '#0D0D10',
                  border: `3px solid ${side.won ? '#D9FF00' : 'rgba(242,236,225,0.16)'}`,
                  padding: isOg ? '18px 20px' : '30px 24px',
                }}
              >
                {side.art && (
                  <img
                    src={side.art}
                    width={isOg ? 96 : 168}
                    height={isOg ? 96 : 168}
                    style={{ objectFit: 'cover', border: '1px solid rgba(245,183,0,0.4)' }}
                  />
                )}
                <span style={{ fontSize: isOg ? 26 : 34, fontWeight: 700, marginTop: 10 }}>
                  @{side.u.handle}
                </span>
                <span
                  style={{
                    fontFamily: 'Anton',
                    fontSize: isOg ? 52 : 76,
                    color: side.won ? '#D9FF00' : '#F2ECE1',
                    lineHeight: 1,
                    marginTop: 6,
                  }}
                >
                  {side.u.bullProjection.multiplierLabel}
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, color: '#F5B700', marginTop: 4 }}>
                  {side.u.score}/100 · {side.u.tierName}
                </span>
                <span
                  style={{
                    marginTop: 10,
                    fontFamily: 'JetBrains Mono',
                    fontSize: 13,
                    fontWeight: 700,
                    color: side.won ? '#070708' : '#9E978B',
                    background: side.won ? '#D9FF00' : 'transparent',
                    border: side.won ? 'none' : '1px solid rgba(242,236,225,0.2)',
                    padding: '4px 12px',
                  }}
                >
                  {side.won ? 'TOUGHER SURVIVOR' : 'OUT-GRINDED'}
                </span>
              </div>
            ))}
          </div>

          {!isOg && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {stats.map((st) => (
                <div
                  key={st.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#0D0D10',
                    border: '1px solid rgba(242,236,225,0.14)',
                    padding: '18px 28px',
                    fontFamily: 'JetBrains Mono',
                  }}
                >
                  <span style={{ fontSize: 28, fontWeight: 700, color: st.aWin ? '#D9FF00' : '#9E978B', width: 170 }}>
                    {st.a}
                  </span>
                  <span style={{ fontSize: 17, color: '#F5B700', letterSpacing: 2 }}>
                    {st.label}
                  </span>
                  <span style={{ fontSize: 28, fontWeight: 700, color: !st.aWin ? '#D9FF00' : '#9E978B', width: 170, textAlign: 'right' }}>
                    {st.b}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: isOg ? 25 : 32, fontWeight: 700, color: '#D9FF00' }}>
              {vs.headline}
            </span>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '1px solid rgba(242,236,225,0.16)',
                paddingTop: 14,
                fontFamily: 'JetBrains Mono',
                fontSize: 16,
                color: '#9E978B',
              }}
            >
              <span>{vs.subline}</span>
              <span style={{ color: '#F5B700', fontWeight: 700 }}>1v1 -&gt; {domain}</span>
            </div>
          </div>
        </div>
      </div>
    ),
    { width, height, fonts }
  );
}

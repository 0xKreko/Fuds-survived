/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
import React from 'react';
import { ImageResponse } from 'next/og';
import { CardTone, Dossier, VersusResult } from '@/types/dossier';
import { getOgFonts, resolveAvatarDataUri } from './og-fonts';

export type CardFormat = 'feed' | 'story' | 'og';

function formatFlapDigits(n: number): string[] {
  return String(Math.max(0, Math.min(999, Math.round(n))))
    .padStart(3, '0')
    .split('');
}

function HazardTape({ height = 18 }: { height?: number }) {
  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        height,
        backgroundImage:
          'repeating-linear-gradient(-45deg, #F5C518 0px, #F5C518 18px, #111316 18px, #111316 36px)',
        borderTop: '2px solid #000',
        borderBottom: '2px solid #000',
      }}
    />
  );
}

function SplitFlapUnit({
  digit,
  size = 'lg',
}: {
  digit: string;
  size?: 'lg' | 'md' | 'sm';
}) {
  const dims =
    size === 'lg'
      ? { w: 122, h: 158, fs: 118 }
      : size === 'md'
        ? { w: 84, h: 110, fs: 82 }
        : { w: 66, h: 86, fs: 62 };

  return (
    <div
      style={{
        display: 'flex',
        position: 'relative',
        width: dims.w,
        height: dims.h,
        background: 'linear-gradient(180deg, #1E2127 0%, #14171C 49%, #0E1014 51%, #181B20 100%)',
        border: '2px solid #323741',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 10px 24px rgba(0,0,0,0.65)',
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          fontFamily: 'Anton',
          fontSize: dims.fs,
          lineHeight: 1,
          color: '#F5F5F0',
          letterSpacing: 2,
        }}
      >
        {digit}
      </span>
      {/* Mechanical horizontal hinge split */}
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          left: 0,
          right: 0,
          top: '50%',
          height: 3,
          background: '#050608',
        }}
      />
    </div>
  );
}

export async function renderDossierImage(params: {
  dossier: Dossier;
  format: CardFormat;
  tone: CardTone;
  hideRage: boolean;
  rageIdx: number;
  domainLabel?: string;
}): Promise<ImageResponse> {
  const { dossier, format, tone, hideRage, rageIdx } = params;
  const domain = params.domainLabel || 'fudssurvived.xyz';
  const fonts = getOgFonts();
  const avatarDataUri = await resolveAvatarDataUri(dossier.avatarUrl);
  const digits = formatFlapDigits(dossier.fudsSurvived);

  const verdict = tone === 'roast' ? dossier.verdictRoast : dossier.verdictFlex;
  const punchline = tone === 'roast' ? dossier.punchlineRoast : dossier.punchlineFlex;
  const safeIdx =
    dossier.rageExhibits.length > 0
      ? Math.abs(rageIdx) % dossier.rageExhibits.length
      : 0;
  const ragePost = !hideRage ? dossier.rageExhibits[safeIdx] ?? null : null;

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
            background: 'linear-gradient(135deg, #0D0F12 0%, #15181E 60%, #0A0B0E 100%)',
            color: '#F5F5F0',
            fontFamily: 'Space Grotesk',
            position: 'relative',
          }}
        >
          <HazardTape height={16} />
          <div
            style={{
              display: 'flex',
              flex: 1,
              padding: '34px 48px',
              justifyContent: 'space-between',
              gap: 40,
            }}
          >
            {/* Left column: Identity + Split Flap */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '50%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                {avatarDataUri ? (
                  <img
                    src={avatarDataUri}
                    width={72}
                    height={72}
                    style={{ borderRadius: 12, border: '2px solid #F5C518', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      width: 72,
                      height: 72,
                      borderRadius: 12,
                      background: '#1E222A',
                      border: '2px solid #F5C518',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'Anton',
                      fontSize: 34,
                      color: '#F5C518',
                    }}
                  >
                    {dossier.handle.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 30, fontWeight: 700, color: '#FFFFFF' }}>
                      @{dossier.handle}
                    </span>
                    {dossier.isDemo && (
                      <span
                        style={{
                          fontFamily: 'JetBrains Mono',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#0B0C0E',
                          background: '#F5C518',
                          padding: '3px 8px',
                          borderRadius: 4,
                        }}
                      >
                        EXAMPLE DATA
                      </span>
                    )}
                  </div>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 15, color: '#9CA3AF', marginTop: 4 }}>
                    {dossier.bearWindowLabel}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', marginTop: 12 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  {digits.map((d, i) => (
                    <SplitFlapUnit key={i} digit={d} size="md" />
                  ))}
                </div>
                <span
                  style={{
                    fontFamily: 'Anton',
                    fontSize: 42,
                    letterSpacing: 3,
                    color: '#F5C518',
                    marginTop: 10,
                  }}
                >
                  FUDS SURVIVED
                </span>
              </div>

              <div style={{ display: 'flex', fontSize: 20, color: '#D1D5DB', lineHeight: 1.35 }}>
                “{punchline}”
              </div>
            </div>

            {/* Right column: Stamp + FUD LOG + Score */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '46%' }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  border: '3px solid #22C55E',
                  borderRadius: 8,
                  padding: '14px 18px',
                  background: 'rgba(34, 197, 94, 0.08)',
                  transform: 'rotate(-2deg)',
                }}
              >
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 14, color: '#22C55E', fontWeight: 700 }}>
                  SURVIVOR GRADE // LVL {dossier.level}/5 · TOP {dossier.rarityPct}%
                </span>
                <span style={{ fontFamily: 'Anton', fontSize: 38, color: '#F5F5F0', letterSpacing: 1.5, marginTop: 4 }}>
                  {dossier.badge}
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 18, color: '#F5C518', fontWeight: 700 }}>
                  SCORE: {dossier.score}/100
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 14, color: '#9CA3AF', letterSpacing: 2 }}>
                  FUD LOG // EVIDENCE TAGS
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {dossier.fudLog.slice(0, 5).map((item) => (
                    <div
                      key={item.category}
                      style={{
                        display: 'flex',
                        background: '#1B1E24',
                        border: '1px solid #353B45',
                        borderRadius: 6,
                        padding: '6px 12px',
                        fontFamily: 'JetBrains Mono',
                        fontSize: 15,
                        color: '#E5E7EB',
                      }}
                    >
                      {item.label} ×{item.count}
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '1px solid #2A2F38',
                  paddingTop: 14,
                  fontFamily: 'JetBrains Mono',
                  fontSize: 15,
                  color: '#9CA3AF',
                }}
              >
                <span>fudded back {dossier.reactions.fuddedBack} · built {dossier.reactions.ignoredAndBuilt} · panic {dossier.reactions.panicPosted}</span>
                <span style={{ color: '#F5C518', fontWeight: 700 }}>{domain}</span>
              </div>
            </div>
          </div>
          <HazardTape height={12} />
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts,
      }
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
          background: 'linear-gradient(180deg, #0D0F12 0%, #15181E 48%, #0A0B0E 100%)',
          color: '#F5F5F0',
          fontFamily: 'Space Grotesk',
          position: 'relative',
        }}
      >
        <HazardTape height={isStory ? 26 : 20} />

        {/* Main Card Body */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            padding: isStory ? '52px 58px 44px' : '36px 52px 30px',
            justifyContent: 'space-between',
          }}
        >
          {/* Top Header Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              {avatarDataUri ? (
                <img
                  src={avatarDataUri}
                  width={isStory ? 92 : 76}
                  height={isStory ? 92 : 76}
                  style={{ borderRadius: 14, border: '3px solid #F5C518', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    display: 'flex',
                    width: isStory ? 92 : 76,
                    height: isStory ? 92 : 76,
                    borderRadius: 14,
                    background: '#1E222A',
                    border: '3px solid #F5C518',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'Anton',
                    fontSize: 38,
                    color: '#F5C518',
                  }}
                >
                  {dossier.handle.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: isStory ? 38 : 32, fontWeight: 700, color: '#FFFFFF' }}>
                  @{dossier.handle}
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 17, color: '#9CA3AF', marginTop: 4 }}>
                  CASE #{dossier.score} · {dossier.bearWindowLabel}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
              <span
                style={{
                  fontFamily: 'JetBrains Mono',
                  fontSize: 15,
                  fontWeight: 700,
                  color: tone === 'roast' ? '#FF3B30' : '#22C55E',
                  border: `2px solid ${tone === 'roast' ? '#FF3B30' : '#22C55E'}`,
                  padding: '4px 12px',
                  borderRadius: 6,
                }}
              >
                {tone === 'roast' ? 'ROAST MODE' : 'FLEX MODE'}
              </span>
              {dossier.isDemo && (
                <span
                  style={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: 14,
                    fontWeight: 700,
                    background: '#F5C518',
                    color: '#0B0C0E',
                    padding: '3px 10px',
                    borderRadius: 4,
                  }}
                >
                  EXAMPLE DATA
                </span>
              )}
            </div>
          </div>

          {/* Hero Split-Flap Counter + Rotated Stamp */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#111318',
              border: '2px solid #262B34',
              borderRadius: 16,
              padding: isStory ? '44px 40px' : '28px 34px',
              marginTop: isStory ? 24 : 14,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', gap: 14 }}>
                {digits.map((d, i) => (
                  <SplitFlapUnit key={i} digit={d} size={isStory ? 'lg' : 'lg'} />
                ))}
              </div>
              <span
                style={{
                  fontFamily: 'Anton',
                  fontSize: isStory ? 56 : 48,
                  letterSpacing: 4,
                  color: '#F5C518',
                  marginTop: 12,
                }}
              >
                FUDS SURVIVED
              </span>
            </div>

            {/* Rotated Stamp */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                border: '4px solid #22C55E',
                borderRadius: 12,
                padding: '18px 24px',
                background: 'rgba(34, 197, 94, 0.08)',
                transform: 'rotate(-6deg)',
                width: 310,
              }}
            >
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 15, color: '#22C55E', fontWeight: 700 }}>
                FUD-PROOF // LVL {dossier.level}/5
              </span>
              <span
                style={{
                  fontFamily: 'Anton',
                  fontSize: 36,
                  color: '#FFFFFF',
                  textAlign: 'center',
                  lineHeight: 1.05,
                  marginTop: 6,
                }}
              >
                {dossier.badge}
              </span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 20, color: '#F5C518', fontWeight: 700, marginTop: 8 }}>
                {dossier.score}/100 · TOP {dossier.rarityPct}%
              </span>
            </div>
          </div>

          {/* FUD LOG Evidence Tags */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: isStory ? 26 : 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, color: '#9CA3AF', letterSpacing: 2 }}>
                FUD LOG // EVIDENCE TAGS
              </span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, color: '#9CA3AF' }}>
                FEAR STREAK: {dossier.longestFearStreakDays}D
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {dossier.fudLog.length > 0 ? (
                dossier.fudLog.slice(0, 6).map((item) => (
                  <div
                    key={item.category}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      background: '#1A1D24',
                      border: '1.5px solid #343A46',
                      borderRadius: 8,
                      padding: isStory ? '12px 18px' : '9px 15px',
                      fontFamily: 'JetBrains Mono',
                      fontSize: isStory ? 21 : 18,
                      color: '#F3F4F6',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        width: 8,
                        height: 8,
                        borderRadius: 999,
                        background: '#F5C518',
                      }}
                    />
                    <span>{item.label}</span>
                    <span style={{ color: '#F5C518', fontWeight: 700 }}>×{item.count}</span>
                  </div>
                ))
              ) : (
                <div
                  style={{
                    display: 'flex',
                    fontFamily: 'JetBrains Mono',
                    fontSize: 18,
                    color: '#9CA3AF',
                  }}
                >
                  no fud tags recorded on public timeline
                </div>
              )}
            </div>
          </div>

          {/* Top FUDs Survived */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: isStory ? 26 : 14 }}>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, color: '#9CA3AF', letterSpacing: 2 }}>
              TOP FUDS SURVIVED
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {dossier.topFuds.slice(0, 3).map((ev, idx) => (
                <div
                  key={ev.eventId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#14171D',
                    borderLeft: '4px solid #F5C518',
                    borderRadius: 6,
                    padding: isStory ? '14px 18px' : '10px 16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 18, color: '#F5C518', fontWeight: 700 }}>
                      0{idx + 1}
                    </span>
                    <span style={{ fontSize: isStory ? 22 : 19, fontWeight: 700, color: '#FFFFFF' }}>
                      {ev.title}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'JetBrains Mono', fontSize: 16 }}>
                    <span style={{ color: '#FF3B30', fontWeight: 700 }}>F&G {ev.fngLow}</span>
                    <span style={{ color: '#D1D5DB', background: '#232832', padding: '4px 10px', borderRadius: 4 }}>
                      {ev.reaction}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Exhibit A — Rage Post (Hideable) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              background: '#181214',
              border: '2px solid #FF3B30',
              borderRadius: 12,
              padding: isStory ? '26px 28px' : '18px 24px',
              marginTop: isStory ? 26 : 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, fontWeight: 700, color: '#FF3B30', letterSpacing: 1.5 }}>
                EXHIBIT A // {ragePost ? ragePost.tag : 'REDACTED BY DEFENDANT'}
              </span>
              {ragePost && (
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 15, color: '#9CA3AF' }}>
                  {ragePost.date} · F&G {ragePost.fngOnDay}
                </span>
              )}
            </div>
            {ragePost ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                <span style={{ fontSize: isStory ? 26 : 22, color: '#FFFFFF', lineHeight: 1.35 }}>
                  “{ragePost.text}”
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, color: '#9CA3AF' }}>
                  LIKES {ragePost.likes}  ·  REPLIES {ragePost.replies}  ·  RTS {ragePost.retweets}  ·  RAGE {ragePost.intensityScore}/100
                </span>
              </div>
            ) : (
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 20, color: '#9CA3AF', marginTop: 10 }}>
                [███████████████████] — hidden by user before sharing
              </span>
            )}
          </div>

          {/* Reactions Strip + Verdict */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: isStory ? 26 : 14 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                background: '#12151B',
                border: '1px solid #2A303B',
                borderRadius: 8,
                padding: '12px 20px',
                fontFamily: 'JetBrains Mono',
                fontSize: isStory ? 20 : 17,
                color: '#D1D5DB',
              }}
            >
              <span>fudded back {dossier.reactions.fuddedBack}</span>
              <span style={{ color: '#4B5563' }}>·</span>
              <span>ignored &amp; built {dossier.reactions.ignoredAndBuilt}</span>
              <span style={{ color: '#4B5563' }}>·</span>
              <span>panic posted {dossier.reactions.panicPosted}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: isStory ? 30 : 25, fontWeight: 700, color: '#F5C518' }}>
                “{punchline}”
              </span>
              <span style={{ fontSize: isStory ? 22 : 18, color: '#D1D5DB' }}>
                {verdict}
              </span>
            </div>
          </div>

          {/* Footer CTA */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '2px solid #262B34',
              paddingTop: 18,
              marginTop: isStory ? 20 : 10,
              fontFamily: 'JetBrains Mono',
              fontSize: 18,
            }}
          >
            <span style={{ color: '#9CA3AF' }}>built for the 2026 trenches</span>
            <span style={{ color: '#F5C518', fontWeight: 700 }}>
              count ur fuds -&gt; {domain}
            </span>
          </div>
        </div>

        <HazardTape height={isStory ? 20 : 14} />
      </div>
    ),
    {
      width,
      height,
      fonts,
    }
  );
}

export async function renderVersusImage(params: {
  vs: VersusResult;
  format: 'feed' | 'og';
  domainLabel?: string;
}): Promise<ImageResponse> {
  const { vs, format } = params;
  const domain = params.domainLabel || 'fudssurvived.xyz';
  const fonts = getOgFonts();
  const [avatarA, avatarB] = await Promise.all([
    resolveAvatarDataUri(vs.userA.avatarUrl),
    resolveAvatarDataUri(vs.userB.avatarUrl),
  ]);

  const isOg = format === 'og';
  const width = isOg ? 1200 : 1080;
  const height = isOg ? 630 : 1350;

  const stats = [
    { label: 'SURVIVOR SCORE', a: `${vs.userA.score}/100`, b: `${vs.userB.score}/100`, aWin: vs.userA.score >= vs.userB.score },
    { label: 'FUDS SURVIVED', a: String(vs.userA.fudsSurvived), b: String(vs.userB.fudsSurvived), aWin: vs.userA.fudsSurvived >= vs.userB.fudsSurvived },
    { label: 'FEAR STREAK', a: `${vs.userA.longestFearStreakDays}d`, b: `${vs.userB.longestFearStreakDays}d`, aWin: vs.userA.longestFearStreakDays >= vs.userB.longestFearStreakDays },
    { label: 'IGNORED & BUILT', a: String(vs.userA.reactions.ignoredAndBuilt), b: String(vs.userB.reactions.ignoredAndBuilt), aWin: vs.userA.reactions.ignoredAndBuilt >= vs.userB.reactions.ignoredAndBuilt },
  ];

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          background: 'linear-gradient(180deg, #0D0F12 0%, #161920 50%, #0A0B0E 100%)',
          color: '#F5F5F0',
          fontFamily: 'Space Grotesk',
        }}
      >
        <HazardTape height={isOg ? 16 : 22} />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            padding: isOg ? '26px 44px' : '46px 54px',
            justifyContent: 'space-between',
          }}
        >
          {/* Title */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'Anton', fontSize: isOg ? 38 : 54, color: '#F5C518', letterSpacing: 3 }}>
              TRENCH SHOWDOWN // 1V1
            </span>
            {(vs.userA.isDemo || vs.userB.isDemo) && (
              <span
                style={{
                  fontFamily: 'JetBrains Mono',
                  fontSize: 15,
                  fontWeight: 700,
                  background: '#F5C518',
                  color: '#0B0C0E',
                  padding: '4px 10px',
                  borderRadius: 4,
                }}
              >
                EXAMPLE DATA
              </span>
            )}
          </div>

          {/* Fighters row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'stretch', gap: 24 }}>
            {[
              { u: vs.userA, av: avatarA, won: vs.winner === 'A' },
              { u: vs.userB, av: avatarB, won: vs.winner === 'B' },
            ].map((side, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1,
                  background: side.won ? 'rgba(34, 197, 94, 0.1)' : '#14171D',
                  border: `3px solid ${side.won ? '#22C55E' : '#2C323D'}`,
                  borderRadius: 16,
                  padding: isOg ? '18px 20px' : '34px 24px',
                }}
              >
                {side.av ? (
                  <img
                    src={side.av}
                    width={isOg ? 64 : 96}
                    height={isOg ? 64 : 96}
                    style={{ borderRadius: 14, border: '2px solid #F5C518', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      width: isOg ? 64 : 96,
                      height: isOg ? 64 : 96,
                      borderRadius: 14,
                      background: '#1E222A',
                      border: '2px solid #F5C518',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'Anton',
                      fontSize: isOg ? 30 : 44,
                      color: '#F5C518',
                    }}
                  >
                    {side.u.handle.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span style={{ fontSize: isOg ? 26 : 34, fontWeight: 700, marginTop: 10 }}>
                  @{side.u.handle}
                </span>
                <span style={{ fontFamily: 'Anton', fontSize: isOg ? 48 : 74, color: side.won ? '#22C55E' : '#F5F5F0', lineHeight: 1.05, marginTop: 6 }}>
                  {String(side.u.fudsSurvived).padStart(3, '0')}
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 15, color: '#9CA3AF' }}>
                  {side.u.badge} · {side.u.score}/100
                </span>
                {side.won && (
                  <span
                    style={{
                      marginTop: 8,
                      fontFamily: 'JetBrains Mono',
                      fontSize: 14,
                      fontWeight: 700,
                      color: '#0B0C0E',
                      background: '#22C55E',
                      padding: '4px 12px',
                      borderRadius: 4,
                    }}
                  >
                    WINNER
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Stat comparison rows (shown on feed, compact on og) */}
          {!isOg && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {stats.map((st) => (
                <div
                  key={st.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#14171D',
                    border: '1px solid #2A303B',
                    borderRadius: 10,
                    padding: '18px 28px',
                    fontFamily: 'JetBrains Mono',
                  }}
                >
                  <span style={{ fontSize: 28, fontWeight: 700, color: st.aWin ? '#22C55E' : '#9CA3AF', width: 160 }}>
                    {st.a}
                  </span>
                  <span style={{ fontSize: 18, color: '#F5C518', letterSpacing: 2 }}>
                    {st.label}
                  </span>
                  <span style={{ fontSize: 28, fontWeight: 700, color: !st.aWin ? '#22C55E' : '#9CA3AF', width: 160, textAlign: 'right' }}>
                    {st.b}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Verdict + Footer */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: isOg ? 26 : 34, fontWeight: 700, color: '#F5C518' }}>
              {vs.headline}
            </span>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '2px solid #262B34',
                paddingTop: 14,
                fontFamily: 'JetBrains Mono',
                fontSize: 17,
                color: '#9CA3AF',
              }}
            >
              <span>{vs.subline}</span>
              <span style={{ color: '#F5C518', fontWeight: 700 }}>run 1v1 -&gt; {domain}</span>
            </div>
          </div>
        </div>
        <HazardTape height={isOg ? 12 : 16} />
      </div>
    ),
    { width, height, fonts }
  );
}

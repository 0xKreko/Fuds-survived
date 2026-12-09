'use client';

import { useState } from 'react';
import { Film, Loader2 } from 'lucide-react';
import { CardTone, ToughnessReport } from '@/types/toughness';

interface MotionVideoExporterProps {
  report: ToughnessReport;
  tone: CardTone;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Generates an animated 4.2-second 720x900 30fps motion graphic (.webm) directly in the browser
 * so CT users can upload an actual video card to X for higher reach.
 */
export function MotionVideoExporter({ report, tone }: MotionVideoExporterProps) {
  const [rendering, setRendering] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const exportMotionCard = async () => {
    if (rendering) return;
    if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
      setStatus('Video export not supported in this browser — use PNG export.');
      return;
    }

    setRendering(true);
    setStatus('forging 4s motion card…');

    try {
      const W = 720;
      const H = 900;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const artImg = await loadImage(report.artPath);

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
          ? 'video/webm'
          : '';

      const stream = canvas.captureStream(30);
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3_000_000 })
        : new MediaRecorder(stream);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const done = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      });

      const embers = Array.from({ length: 42 }).map(() => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vy: 1.5 + Math.random() * 3.5,
        size: 2 + Math.random() * 4,
      }));

      recorder.start();
      const durationMs = 4000;
      const start = performance.now();
      const headline = tone === 'roast' ? report.headlineRoast : report.headlineFlex;

      await new Promise<void>((resolve) => {
        const tick = (now: number) => {
          const elapsed = now - start;
          const t = Math.min(1, elapsed / durationMs);

          // Background obsidian
          ctx.fillStyle = '#070708';
          ctx.fillRect(0, 0, W, H);

          // Top bar
          const barGrad = ctx.createLinearGradient(0, 0, W, 0);
          barGrad.addColorStop(0, '#E11D2E');
          barGrad.addColorStop(0.5, '#F5B700');
          barGrad.addColorStop(1, '#D9FF00');
          ctx.fillStyle = barGrad;
          ctx.fillRect(0, 0, W, 10);
          ctx.fillRect(0, H - 10, W, 10);

          // Animated sparks/candles
          for (const e of embers) {
            if (t < 0.35) {
              // Bear rain down
              e.y = (e.y + e.vy * 2.2) % H;
              ctx.fillStyle = 'rgba(225, 29, 46, 0.42)';
              ctx.fillRect(e.x, e.y, 3, 22);
            } else {
              // Rising gold bull embers
              e.y = (e.y - e.vy * 1.8 + H) % H;
              ctx.fillStyle = 'rgba(217, 255, 0, 0.45)';
              ctx.fillRect(e.x, e.y, e.size, e.size);
            }
          }

          // Header
          ctx.fillStyle = '#9E978B';
          ctx.font = 'bold 18px monospace';
          ctx.fillText('HOW TOUGH ARE U ON BEAR MARKET?', 48, 62);
          ctx.fillStyle = '#F2ECE1';
          ctx.font = 'bold 34px sans-serif';
          ctx.fillText(`@${report.handle}`, 48, 108);

          // Artwork reveal
          if (artImg) {
            const artAlpha = Math.min(1, Math.max(0, (t - 0.15) * 2.5));
            const zoom = 1.12 - artAlpha * 0.12;
            const boxSize = 270;
            const ax = 48;
            const ay = 148;
            ctx.save();
            ctx.globalAlpha = artAlpha;
            ctx.beginPath();
            ctx.rect(ax, ay, boxSize, boxSize);
            ctx.clip();
            const dw = boxSize * zoom;
            const dh = boxSize * zoom;
            ctx.drawImage(artImg, ax - (dw - boxSize) / 2, ay - (dh - boxSize) / 2, dw, dh);
            ctx.restore();
            ctx.strokeStyle = 'rgba(245, 183, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.strokeRect(ax, ay, boxSize, boxSize);
          }

          // Animated Toughness Score
          const scoreProgress = Math.min(1, Math.max(0, (t - 0.08) / 0.42));
          const shownScore = Math.round(report.score * (1 - Math.pow(1 - scoreProgress, 2.5)));
          ctx.fillStyle = '#F5B700';
          ctx.font = 'bold 16px monospace';
          ctx.fillText('2026 BEAR TOUGHNESS', 352, 185);
          ctx.fillStyle = '#F2ECE1';
          ctx.font = 'bold 116px Impact, sans-serif';
          ctx.fillText(String(shownScore), 350, 296);
          ctx.fillStyle = '#9E978B';
          ctx.font = 'bold 28px monospace';
          ctx.fillText('/100', 488, 296);
          ctx.fillStyle = '#D9FF00';
          ctx.font = 'bold 34px Impact, sans-serif';
          ctx.fillText(report.tierName, 352, 348);
          ctx.fillStyle = '#9E978B';
          ctx.font = '16px monospace';
          ctx.fillText(report.tierRank, 352, 382);

          // Bull Payoff Ignition Box
          const bullReveal = Math.min(1, Math.max(0, (t - 0.45) * 3.5));
          if (bullReveal > 0) {
            ctx.save();
            ctx.globalAlpha = bullReveal;
            ctx.fillStyle = 'rgba(245, 183, 0, 0.14)';
            ctx.fillRect(48, 456, W - 96, 168);
            ctx.strokeStyle = '#F5B700';
            ctx.lineWidth = 3;
            ctx.strokeRect(48, 456, W - 96, 168);

            ctx.fillStyle = '#F5B700';
            ctx.font = 'bold 16px monospace';
            ctx.fillText('PROJECTED BULL MARKET PAYOFF (IF CONSISTENT)', 74, 496);

            ctx.fillStyle = '#D9FF00';
            ctx.font = 'bold 82px Impact, sans-serif';
            ctx.fillText(report.bullProjection.multiplierLabel, 74, 588);

            ctx.fillStyle = '#F2ECE1';
            ctx.font = 'bold 24px monospace';
            ctx.fillText(
              `$10K -> ${report.bullProjection.projectedFrom10kLabel}`,
              310,
              552
            );
            ctx.fillStyle = '#F5B700';
            ctx.font = 'bold 22px Impact, sans-serif';
            ctx.fillText(report.bullProjection.exitTier, 310, 588);
            ctx.restore();
          }

          // 4 Pillar Bars
          const bars = [
            { label: 'CONSISTENCY', v: report.pillars.consistency, m: 30 },
            { label: 'RED-DAY GRIT', v: report.pillars.redDayGrit, m: 25 },
            { label: 'STREAK', v: report.pillars.streak, m: 25 },
            { label: 'BUILDER SIGNAL', v: report.pillars.builderSignal, m: 20 },
          ];
          const barProg = Math.min(1, Math.max(0, (t - 0.52) * 2.5));
          bars.forEach((b, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const bx = 48 + col * 324;
            const by = 668 + row * 56;
            const bw = 296;
            ctx.fillStyle = '#C5BEB2';
            ctx.font = 'bold 13px monospace';
            ctx.fillText(`${b.label}  ${b.v}/${b.m}`, bx, by);
            ctx.fillStyle = 'rgba(242, 236, 225, 0.14)';
            ctx.fillRect(bx, by + 10, bw, 10);
            ctx.fillStyle = '#D9FF00';
            ctx.fillRect(bx, by + 10, bw * (b.v / b.m) * barProg, 10);
          });

          // Verdict + Footer
          ctx.fillStyle = '#D9FF00';
          ctx.font = 'bold 20px sans-serif';
          ctx.fillText(`"${headline.slice(0, 56)}"`, 48, 816);

          ctx.fillStyle = '#9E978B';
          ctx.font = '15px monospace';
          ctx.fillText('TEST YOUR BEAR TOUGHNESS -> fuds-survived.vercel.app', 48, 858);

          if (elapsed < durationMs) {
            requestAnimationFrame(tick);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(tick);
      });

      recorder.stop();
      const blob = await done;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bear-toughness-${report.handle}-${tone}.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus('motion video downloaded (.webm)!');
      setTimeout(() => setStatus(null), 3000);
    } catch {
      setStatus('Could not record video — use PNG download instead.');
    } finally {
      setRendering(false);
    }
  };

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={exportMotionCard}
        disabled={rendering}
        className="w-full inline-flex items-center justify-center gap-2 border border-[#d9ff00]/60 bg-[#d9ff00]/10 px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#d9ff00] hover:bg-[#d9ff00] hover:text-[#070708] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {rendering ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            forging 4s video…
          </>
        ) : (
          <>
            <Film className="h-4 w-4" />
            download 4s motion card (.webm)
          </>
        )}
      </button>
      {status && (
        <p className="font-mono text-[11px] text-[#f5b700] text-center">{status}</p>
      )}
    </div>
  );
}

'use client';

import { useEffect, useRef } from 'react';

interface BearStormCanvasProps {
  mode?: 'hybrid' | 'bear' | 'bull';
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  len: number;
  kind: 'candle' | 'ember';
  alpha: number;
  size: number;
}

/**
 * 60fps HTML5 ambient motion graphics canvas:
 * Bear-market falling crimson candle rain colliding with rising molten-gold bull embers.
 */
export function BearStormCanvas({
  mode = 'hybrid',
  className = '',
}: BearStormCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(240, rect.height);
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = 48;
    const particles: Particle[] = Array.from({ length: count }).map((_, i) => {
      const isEmber =
        mode === 'bull' ? true : mode === 'bear' ? false : i % 2 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: isEmber ? (Math.random() - 0.5) * 0.45 : -0.35,
        vy: isEmber ? -(0.6 + Math.random() * 1.4) : 1.1 + Math.random() * 2.1,
        len: isEmber ? 2 + Math.random() * 3 : 14 + Math.random() * 28,
        kind: isEmber ? 'ember' : 'candle',
        alpha: 0.14 + Math.random() * 0.34,
        size: isEmber ? 1.5 + Math.random() * 2.2 : 2 + Math.random() * 2,
      };
    });

    let lastFrame = 0;
    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (now - lastFrame < 33) return; // cap at ~30fps for silky mobile battery & Lighthouse perf
      lastFrame = now;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.kind === 'candle') {
          if (p.y > height + 40) {
            p.y = -30;
            p.x = Math.random() * width;
          }
          // Bear red candlestick wick + body
          ctx.strokeStyle = `rgba(225, 29, 46, ${p.alpha * 0.65})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - 6);
          ctx.lineTo(p.x, p.y + p.len + 6);
          ctx.stroke();

          ctx.fillStyle = `rgba(225, 29, 46, ${p.alpha})`;
          ctx.fillRect(p.x - p.size * 0.6, p.y, p.size * 1.2, p.len);
        } else {
          if (p.y < -20) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          // Rising molten-gold / acid bull ember
          ctx.fillStyle =
            p.size > 2.8
              ? `rgba(217, 255, 0, ${p.alpha})`
              : `rgba(245, 183, 0, ${p.alpha})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

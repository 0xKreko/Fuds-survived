'use client';

import { useState } from 'react';
import { TimelinePoint } from '@/types/dossier';

export function SurvivalTimeline({ points }: { points: TimelinePoint[] }) {
  const [selected, setSelected] = useState<TimelinePoint | null>(null);

  if (points.length < 2) return null;

  const width = 640;
  const height = 190;
  const padX = 24;
  const padY = 20;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const maxPosts = Math.max(1, ...points.map((p) => p.posts));

  const coords = points.map((pt, i) => {
    const x = padX + (i / (points.length - 1)) * plotW;
    const y = padY + (1 - pt.fng / 100) * plotH;
    const barH = (pt.posts / maxPosts) * (plotH * 0.45);
    return { x, y, barH, pt };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const fearThresholdY = padY + (1 - 40 / 100) * plotH;
  const extremeFearY = padY + (1 - 20 / 100) * plotH;

  return (
    <div className="rounded-xl border border-[#2a303b] bg-[#111419] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-[#f5c518]">
            2026 Survival Seismograph
          </h3>
          <p className="text-xs text-[#9ca3af] mt-0.5">
            fear &amp; greed curve (red line) vs your posting activity (yellow bars)
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px] text-[#9ca3af]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#ff3b30]" /> F&amp;G index
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[#f5c518]" /> ur posts
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[320px] h-auto"
          role="img"
          aria-label="2026 Fear and Greed Index versus user posting timeline"
        >
          {/* Extreme Fear Zone (< 20) */}
          <rect
            x={padX}
            y={extremeFearY}
            width={plotW}
            height={height - padY - extremeFearY}
            fill="rgba(255, 59, 48, 0.12)"
          />
          {/* Fear Threshold Line (40) */}
          <line
            x1={padX}
            y1={fearThresholdY}
            x2={width - padX}
            y2={fearThresholdY}
            stroke="#4b5563"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          <text x={width - padX - 4} y={fearThresholdY - 5} textAnchor="end" fill="#9ca3af" fontSize="9" fontFamily="monospace">
            FEAR &lt; 40
          </text>
          <text x={width - padX - 4} y={extremeFearY + 11} textAnchor="end" fill="#ff3b30" fontSize="9" fontFamily="monospace">
            EXTREME FEAR &lt; 20
          </text>

          {/* User Post Bars */}
          {coords.map((c, i) =>
            c.pt.posts > 0 ? (
              <rect
                key={`bar-${i}`}
                x={c.x - 5}
                y={height - padY - c.barH}
                width={10}
                height={Math.max(4, c.barH)}
                rx={2}
                fill="#f5c518"
                opacity={selected?.date === c.pt.date ? 1 : 0.72}
              />
            ) : null
          )}

          {/* F&G Curve */}
          <path d={linePath} fill="none" stroke="#ff3b30" strokeWidth="2.5" strokeLinejoin="round" />

          {/* Interactive Data Nodes */}
          {coords.map((c, i) => (
            <g
              key={`pt-${i}`}
              className="cursor-pointer"
              onClick={() => setSelected(c.pt)}
            >
              <circle
                cx={c.x}
                cy={c.y}
                r={c.pt.eventLabel ? 5 : 3}
                fill={c.pt.fng <= 20 ? '#ff3b30' : '#f5f5f0'}
                stroke="#0b0c0e"
                strokeWidth="1.5"
              />
              <circle cx={c.x} cy={c.y} r={12} fill="transparent" />
            </g>
          ))}
        </svg>
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-[#222730] pt-2.5 font-mono text-xs text-[#d1d5db]">
        {selected ? (
          <span>
            <strong className="text-[#f5c518]">{selected.date}</strong> · F&amp;G:{' '}
            <strong className={selected.fng <= 20 ? 'text-[#ff3b30]' : 'text-[#f5f5f0]'}>
              {selected.fng}
            </strong>{' '}
            · {selected.posts} posts
            {selected.eventLabel ? ` · wave: ${selected.eventLabel}` : ''}
          </span>
        ) : (
          <span className="text-[#9ca3af]">tap any dot on the curve to inspect a 2026 FUD wave</span>
        )}
      </div>
    </div>
  );
}

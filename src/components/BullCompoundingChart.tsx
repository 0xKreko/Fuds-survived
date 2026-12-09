'use client';

import { useState } from 'react';
import { BullProjection } from '@/types/toughness';

export function BullCompoundingChart({ projection }: { projection: BullProjection }) {
  const [activeIdx, setActiveIdx] = useState<number>(projection.curve.length - 1);
  const pts = projection.curve;
  if (pts.length < 2) return null;

  const width = 680;
  const height = 240;
  const padL = 42;
  const padR = 24;
  const padT = 26;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxY = Math.max(
    5,
    ...pts.map((p) => Math.max(p.stayConsistent, p.foldToday))
  ) * 1.12;

  const toX = (i: number) => padL + (i / (pts.length - 1)) * plotW;
  const toY = (v: number) => padT + (1 - v / maxY) * plotH;

  const stayPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p.stayConsistent).toFixed(1)}`)
    .join(' ');
  const stayArea = `${stayPath} L ${toX(pts.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${padL} ${(padT + plotH).toFixed(1)} Z`;

  const foldPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p.foldToday).toFixed(1)}`)
    .join(' ');

  const selected = pts[activeIdx] ?? pts[pts.length - 1];
  const stayDollars = Math.round(10000 * selected.stayConsistent).toLocaleString('en-US');
  const foldDollars = Math.round(10000 * selected.foldToday).toLocaleString('en-US');

  return (
    <div className="border border-[#f2ece1]/15 bg-[#0b0b0d] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#d9ff00]">
            BULL MARKET PAYOFF SIMULATION
          </p>
          <h3 className="mt-1 font-[family-name:var(--font-anton)] text-2xl sm:text-3xl tracking-wide text-[#f2ece1]">
            IF YOU STAY CONSISTENT VS IF YOU FOLD TODAY
          </h3>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px] uppercase">
          <span className="inline-flex items-center gap-2 text-[#d9ff00]">
            <span className="h-2.5 w-2.5 bg-[#d9ff00]" /> STAY CONSISTENT
          </span>
          <span className="inline-flex items-center gap-2 text-[#e11d2e]">
            <span className="h-2.5 w-2.5 bg-[#e11d2e]" /> FOLD TODAY
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[340px] h-auto"
          role="img"
          aria-label="Projected bull market compounding curve comparing staying consistent versus folding today"
        >
          <defs>
            <linearGradient id="bullAreaGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d9ff00" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f5b700" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0.25, 0.5, 0.75, 1].map((t) => {
            const y = padT + (1 - t) * plotH;
            const val = (maxY * t).toFixed(0);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="rgba(242,236,225,0.08)"
                  strokeDasharray="3 4"
                />
                <text
                  x={padL - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="#9e978b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {val}x
                </text>
              </g>
            );
          })}

          {/* Area under Stay Consistent curve */}
          <path d={stayArea} fill="url(#bullAreaGlow)" />

          {/* Fold Today line */}
          <path
            d={foldPath}
            fill="none"
            stroke="#e11d2e"
            strokeWidth="2.2"
            strokeDasharray="6 5"
          />

          {/* Stay Consistent line */}
          <path
            d={stayPath}
            fill="none"
            stroke="#d9ff00"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Interactive Phase Nodes */}
          {pts.map((p, i) => {
            const cx = toX(i);
            const cy = toY(p.stayConsistent);
            const isActive = i === activeIdx;
            return (
              <g
                key={p.phase}
                className="cursor-pointer"
                onClick={() => setActiveIdx(i)}
              >
                {isActive && (
                  <line
                    x1={cx}
                    y1={padT}
                    x2={cx}
                    y2={padT + plotH}
                    stroke="rgba(217,255,0,0.35)"
                    strokeWidth="1.5"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 6.5 : 4}
                  fill={isActive ? '#d9ff00' : '#f5b700'}
                  stroke="#070708"
                  strokeWidth="2"
                />
                <circle cx={cx} cy={cy} r={16} fill="transparent" />
                <text
                  x={cx}
                  y={height - 12}
                  textAnchor="middle"
                  fill={isActive ? '#d9ff00' : '#9e978b'}
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight={isActive ? '700' : '400'}
                >
                  {p.phase}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Phase Readout */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#f2ece1]/12 pt-4 font-mono text-xs">
        <div className="bg-[#121216] px-3.5 py-2.5 border border-[#f2ece1]/10">
          <span className="block text-[10px] text-[#9e978b]">SELECTED PHASE</span>
          <strong className="text-sm text-[#f2ece1]">{selected.phase}</strong>
        </div>
        <div className="bg-[#d9ff00]/10 px-3.5 py-2.5 border border-[#d9ff00]/40">
          <span className="block text-[10px] text-[#d9ff00]">IF U STAY CONSISTENT</span>
          <strong className="text-sm text-[#d9ff00]">
            {selected.stayConsistent.toFixed(1)}x ($10K → ${stayDollars})
          </strong>
        </div>
        <div className="bg-[#e11d2e]/10 px-3.5 py-2.5 border border-[#e11d2e]/35">
          <span className="block text-[10px] text-[#ff707c]">IF U FOLD TODAY</span>
          <strong className="text-sm text-[#ff707c]">
            {selected.foldToday.toFixed(1)}x ($10K → ${foldDollars})
          </strong>
        </div>
      </div>
    </div>
  );
}

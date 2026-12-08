'use client';

import { useEffect, useState } from 'react';

interface SplitFlapCounterProps {
  value: number;
  animate?: boolean;
  size?: 'lg' | 'md';
}

export function SplitFlapCounter({ value, animate = false, size = 'lg' }: SplitFlapCounterProps) {
  const target = Math.max(0, Math.min(999, Math.round(value)));
  const [animatedVal, setAnimatedVal] = useState(0);

  useEffect(() => {
    if (!animate || target === 0) return;

    const steps = Math.min(24, Math.max(10, target));
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const eased = 1 - Math.pow(1 - step / steps, 2.2);
      const next = Math.round(eased * target);
      setAnimatedVal(next);
      if (step >= steps) {
        setAnimatedVal(target);
        clearInterval(timer);
      }
    }, 45);

    return () => clearInterval(timer);
  }, [target, animate]);

  const displayVal = animate ? animatedVal : target;

  const digits = String(displayVal).padStart(3, '0').split('');
  const boxCls =
    size === 'lg'
      ? 'h-24 w-[70px] sm:h-28 sm:w-[84px] text-6xl sm:text-7xl'
      : 'h-16 w-12 sm:h-20 sm:w-14 text-4xl sm:text-5xl';

  return (
    <div
      className="inline-flex items-center gap-2 sm:gap-2.5"
      aria-label={`${target} fuds survived`}
      role="status"
    >
      {digits.map((digit, idx) => (
        <div
          key={`${idx}-${digit}`}
          className={`relative flex items-center justify-center overflow-hidden rounded-lg border-2 border-[#343a46] bg-gradient-to-b from-[#20242b] via-[#15181e] to-[#111419] shadow-[0_8px_20px_rgba(0,0,0,0.65)] animate-flap ${boxCls}`}
        >
          {/* Corner rivets */}
          <span className="absolute left-1.5 top-1.5 h-1 w-1 rounded-full bg-[#3f4654]" aria-hidden="true" />
          <span className="absolute right-1.5 top-1.5 h-1 w-1 rounded-full bg-[#3f4654]" aria-hidden="true" />
          <span className="absolute bottom-1.5 left-1.5 h-1 w-1 rounded-full bg-[#3f4654]" aria-hidden="true" />
          <span className="absolute bottom-1.5 right-1.5 h-1 w-1 rounded-full bg-[#3f4654]" aria-hidden="true" />

          <span className="font-[family-name:var(--font-anton)] leading-none tracking-wider text-[#f5f5f0] tabular-nums select-none">
            {digit}
          </span>

          {/* Mechanical center split hinge */}
          <div
            className="pointer-events-none absolute inset-x-0 top-1/2 h-[2.5px] -translate-y-1/2 bg-[#060709] shadow-[0_1px_0_rgba(255,255,255,0.06)]"
            aria-hidden="true"
          />
        </div>
      ))}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import { sanitizeHandle } from '@/lib/share';

const ARCHETYPE_PICKS = [
  { handle: '0xKreko', stat: '94 · 38.0x' },
  { handle: 'trench_intern', stat: '76 · 18.6x' },
  { handle: 'midcurve_dev', stat: '58 · 8.2x' },
  { handle: 'ct_tourist', stat: '31 · 2.1x' },
];

export function LandingHeroForm() {
  const router = useRouter();
  const [handle, setHandle] = useState('');
  const [loading, setLoading] = useState(false);

  const go = (raw: string) => {
    const clean = sanitizeHandle(raw);
    if (!clean) return;
    setLoading(true);
    router.push(`/u/${encodeURIComponent(clean)}`);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    go(handle || '0xKreko');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <span
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-lg font-bold text-[#d9ff00]"
            aria-hidden="true"
          >
            @
          </span>
          <input
            type="text"
            name="handle"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="enter ur X handle"
            aria-label="Your X handle"
            autoComplete="off"
            spellCheck={false}
            className="w-full border-2 border-[#f2ece1]/30 bg-[#0b0b0d] py-4 pl-10 pr-4 font-mono text-base text-[#f2ece1] placeholder-[#787268] focus:border-[#d9ff00] focus:outline-none transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 bg-[#d9ff00] px-7 py-4 font-mono text-sm font-bold uppercase tracking-wider text-[#070708] hover:bg-[#f5b700] disabled:opacity-70 transition-colors cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              forging…
            </>
          ) : (
            <>
              test my toughness
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9e978b]">
          sample archetypes:
        </span>
        {ARCHETYPE_PICKS.map((a) => (
          <button
            key={a.handle}
            type="button"
            onClick={() => go(a.handle)}
            className="border border-[#f2ece1]/18 bg-[#0c0c0f] px-2.5 py-1 font-mono text-xs text-[#f2ece1] hover:border-[#d9ff00] hover:text-[#d9ff00] transition-colors cursor-pointer"
          >
            @{a.handle} <span className="text-[#f5b700]">{a.stat}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

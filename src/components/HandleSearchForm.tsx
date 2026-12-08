'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import { sanitizeHandle } from '@/lib/share';

const DEMO_QUICK_PICKS = [
  { handle: '0xKreko', tag: 'diamond cockroach' },
  { handle: 'trench_intern', tag: 'trench veteran' },
  { handle: 'ct_tourist', tag: 'bull tourist' },
  { handle: 'ghosted_degen', tag: 'ghosted ct' },
];

export function HandleSearchForm() {
  const router = useRouter();
  const [handle, setHandle] = useState('');
  const [loading, setLoading] = useState(false);

  const submitHandle = (raw: string) => {
    const clean = sanitizeHandle(raw);
    if (!clean) return;
    setLoading(true);
    router.push(`/u/${encodeURIComponent(clean)}`);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitHandle(handle || '0xKreko');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <span
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-lg font-bold text-[#f5c518]"
            aria-hidden="true"
          >
            @
          </span>
          <input
            type="text"
            name="handle"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="enter ur X handle (e.g. 0xKreko)"
            aria-label="Your X handle"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-xl border-2 border-[#323844] bg-[#101217] py-3.5 pl-10 pr-4 font-mono text-base text-white placeholder-[#7a8290] focus:border-[#f5c518] focus:outline-none transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f5c518] px-6 py-3.5 font-mono text-sm font-bold text-[#0b0c0e] shadow-[0_6px_28px_rgba(245,197,24,0.3)] hover:bg-[#ffd645] disabled:opacity-70 transition-colors cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              cooking ur card…
            </>
          ) : (
            <>
              count my fuds
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Instant Demo Profile Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#9ca3af]">
          try example dossiers:
        </span>
        {DEMO_QUICK_PICKS.map((item) => (
          <button
            key={item.handle}
            type="button"
            onClick={() => submitHandle(item.handle)}
            className="rounded-lg border border-[#2c323d] bg-[#14171d] px-2.5 py-1 font-mono text-xs text-[#e5e7eb] hover:border-[#f5c518] hover:text-[#f5c518] transition-colors cursor-pointer"
          >
            @{item.handle} <span className="text-[#9ca3af]">({item.tag})</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ChalkTallies({ count }: { count: number }) {
  const capped = Math.min(50, Math.max(0, count));
  const groups = Math.floor(capped / 5);
  const remainder = capped % 5;

  if (capped === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2.5 opacity-70" aria-hidden="true">
      {Array.from({ length: groups }).map((_, gIdx) => (
        <svg key={gIdx} width="26" height="20" viewBox="0 0 26 20" fill="none">
          <path d="M4 2 L3 18" stroke="#D8D8CE" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M9 2 L8.5 18" stroke="#D8D8CE" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M14 2 L13.5 18" stroke="#D8D8CE" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M19 2 L18.5 18" stroke="#D8D8CE" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M1 15 L23 4" stroke="#F5C518" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ))}
      {remainder > 0 && (
        <svg width={remainder * 5 + 4} height="20" viewBox={`0 0 ${remainder * 5 + 4} 20`} fill="none">
          {Array.from({ length: remainder }).map((_, rIdx) => (
            <path
              key={rIdx}
              d={`M${4 + rIdx * 5} 2 L${3.5 + rIdx * 5} 18`}
              stroke="#D8D8CE"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}
        </svg>
      )}
    </div>
  );
}

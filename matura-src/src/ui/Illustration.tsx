// Proste ilustracje (SVG, kolory z motywu): nagłówek Startu, puste stany, kamienie milowe.

export type IllKind = 'poranek' | 'dzien' | 'wieczor' | 'gotowe' | 'wolne' | 'puste';

export function Illustration({ kind, size = 96 }: { kind: IllKind; size?: number }) {
  const a = 'var(--atrament)';
  const soft = 'color-mix(in srgb, var(--atrament) 18%, var(--powierzchnia))';
  const ok = 'var(--dobrze)';
  const sun = 'var(--seria)';
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" className="ill">
      <circle cx="48" cy="48" r="44" fill={soft} />
      {kind === 'poranek' ? (
        <>
          <circle cx="48" cy="58" r="18" fill={sun} />
          <rect x="8" y="58" width="80" height="30" fill={soft} />
          <path d="M14 62h68" stroke={a} strokeWidth="3" strokeLinecap="round" />
          <path d="M48 28v8M26 38l6 5M70 38l-6 5" stroke={sun} strokeWidth="3" strokeLinecap="round" />
        </>
      ) : kind === 'dzien' ? (
        <>
          <circle cx="62" cy="34" r="12" fill={sun} />
          <path d="M18 70c8-14 18-20 30-20s22 6 30 20z" fill={a} opacity="0.85" />
          <path d="M34 70c5-8 10-12 18-12s13 4 18 12z" fill={ok} opacity="0.85" />
        </>
      ) : kind === 'wieczor' ? (
        <>
          <path d="M58 24a20 20 0 1 0 14 34 16 16 0 0 1-14-34z" fill={sun} />
          <circle cx="30" cy="30" r="2" fill={a} />
          <circle cx="40" cy="20" r="1.6" fill={a} />
          <circle cx="24" cy="48" r="1.6" fill={a} />
        </>
      ) : kind === 'gotowe' ? (
        <>
          <circle cx="48" cy="48" r="26" fill={ok} />
          <path d="M36 49l8 8 16-17" stroke="var(--powierzchnia)" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : kind === 'wolne' ? (
        <>
          <path d="M30 66h36" stroke={a} strokeWidth="4" strokeLinecap="round" />
          <path d="M34 66c0-12 6-22 14-22s14 10 14 22" fill={ok} opacity="0.85" />
          <path d="M48 44V28M48 32c6-6 12-6 14-4M48 36c-6-6-12-6-14-4" stroke={ok} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="28" y="26" width="40" height="46" rx="6" fill="var(--powierzchnia)" stroke={a} strokeWidth="3" />
          <path d="M36 40h24M36 50h24M36 60h14" stroke={a} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function timeOfDay(h = new Date().getHours()): { greet: string; ill: IllKind } {
  if (h >= 5 && h < 11) return { greet: 'Dzień dobry', ill: 'poranek' };
  if (h >= 11 && h < 18) return { greet: 'Cześć', ill: 'dzien' };
  if (h >= 18 && h < 23) return { greet: 'Dobry wieczór', ill: 'wieczor' };
  return { greet: 'Późno już', ill: 'wieczor' };
}

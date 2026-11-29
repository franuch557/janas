// Znak aplikacji: fragment karty odpowiedzi CKE. Cztery kratki (A–D, a zarazem
// cztery egzaminy), jedna zamalowana: wybrana odpowiedź.

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="var(--atrament)" />
      <circle cx="11" cy="11" r="4.25" fill="none" stroke="var(--na-atramencie)" strokeWidth="2" opacity="0.55" />
      <circle cx="21" cy="11" r="4.25" fill="none" stroke="var(--na-atramencie)" strokeWidth="2" opacity="0.55" />
      <circle cx="11" cy="21" r="4.25" fill="none" stroke="var(--na-atramencie)" strokeWidth="2" opacity="0.55" />
      <circle cx="21" cy="21" r="5.25" fill="var(--na-atramencie)" />
      <path d="M18.6 21.1l1.7 1.7 3.2-3.6" fill="none" stroke="var(--atrament)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

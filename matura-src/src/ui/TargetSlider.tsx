// Cel w procentach suwakiem (co 1%). 0 = bez celu. Zapis po chwili od puszczenia,
// bo każda zmiana celu przelicza plan.

import { useEffect, useRef, useState } from 'react';

export function TargetSlider({ value, onChange, label, marks = [30, 50, 70, 90] }: { value: number | undefined; onChange: (v: number | undefined) => void; label: string; marks?: number[] }) {
  const [v, setV] = useState(value ?? 0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => setV(value ?? 0), [value]);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  const set = (n: number) => {
    setV(n);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(n === 0 ? undefined : n), 350);
  };
  return (
    <div className="tslider">
      <div className="row-between">
        <b className="tnum tslider-val">{v === 0 ? 'bez celu' : `${v}%`}</b>
        <span className="row" style={{ gap: 4 }}>
          <button type="button" className="btn btn-quiet btn-sm" aria-label="Mniej o 1%" onClick={() => set(Math.max(0, v - 1))}>
            −
          </button>
          <button type="button" className="btn btn-quiet btn-sm" aria-label="Więcej o 1%" onClick={() => set(Math.min(100, v + 1))}>
            +
          </button>
        </span>
      </div>
      <input type="range" min={0} max={100} step={1} value={v} aria-label={label} aria-valuetext={v === 0 ? 'bez celu' : `${v}%`} onChange={(e) => set(Number(e.target.value))} style={{ ['--p' as string]: `${v}%` }} />
      <div className="tslider-marks" aria-hidden="true">
        {marks.map((m) => (
          <button key={m} type="button" tabIndex={-1} style={{ left: `${m}%` }} onClick={() => set(m)}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}

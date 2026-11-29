// Plan wypracowania z polskiego: teza, lektura obowiązkowa, inny utwór, kontekst, wniosek.
// Podpowiedzi lektur z mapy motywów (motyw rozpoznany w temacie). Używany w kreatorze
// (zakładka „Plan” wypracowania) i w szybkim planie na czas (15 min).

import { useMemo, useState } from 'react';
import type { AppTask } from '../store/derived';
import { BOOKS } from '../store/books';
import { motifsForTopic } from '../logic/motifs';
import { useMotifs } from './Motifs';
import { Icon } from '../ui/icons';

export interface EssayPlan {
  teza: string;
  lektura: string;
  lekturaArg: string;
  inny: string;
  innyArg: string;
  kontekstTyp: string;
  kontekst: string;
  wniosek: string;
}

export const EMPTY_PLAN: EssayPlan = { teza: '', lektura: '', lekturaArg: '', inny: '', innyArg: '', kontekstTyp: '', kontekst: '', wniosek: '' };

export const CONTEXTS = ['historyczny', 'historycznoliteracki', 'biograficzny', 'filozoficzny', 'kulturowy', 'religijny', 'społeczny', 'egzystencjalny'];

/** Temat wypracowania bez dopisku „W pracy odwołaj się do…”. */
export function topicText(t: AppTask): string {
  return (t.summary ?? '').split(/W pracy odwołaj się/)[0].trim();
}

export function planChecks(p: EssayPlan): { label: string; ok: boolean; tip: string }[] {
  const w = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  return [
    { label: 'Teza odpowiada na temat', ok: w(p.teza) >= 6, tip: 'Jedno pełne zdanie, które odpowiada na pytanie z tematu.' },
    { label: 'Lektura obowiązkowa z argumentem', ok: !!p.lektura && w(p.lekturaArg) >= 8, tip: 'Wybierz lekturę z listy CKE i opisz konkretną scenę lub postać.' },
    { label: 'Inny utwór literacki z argumentem', ok: w(p.inny) >= 1 && w(p.innyArg) >= 8, tip: 'Drugi utwór (może spoza lektur) i co z niego potwierdza tezę.' },
    { label: 'Kontekst', ok: !!p.kontekstTyp && w(p.kontekst) >= 6, tip: 'Typ kontekstu i jedno zdanie, jak pogłębia argument.' },
    { label: 'Wniosek', ok: w(p.wniosek) >= 6, tip: 'Podsumowanie, które wraca do tezy innymi słowami.' },
  ];
}

/** Szkielet tekstu z planu (do wstawienia w pustym polu wypracowania). */
export function planToText(p: EssayPlan): string {
  const parts = [
    p.teza.trim() ? `${p.teza.trim()}` : '',
    p.lektura ? `${p.lektura}: ${p.lekturaArg.trim()}` : '',
    p.inny.trim() ? `${p.inny.trim()}: ${p.innyArg.trim()}` : '',
    p.kontekst.trim() ? `Kontekst ${p.kontekstTyp}: ${p.kontekst.trim()}` : '',
    p.wniosek.trim(),
  ].filter(Boolean);
  return parts.join('\n\n');
}

export function planAsNote(p: EssayPlan): string {
  return [
    p.teza && `Teza: ${p.teza}`,
    p.lektura && `1. ${p.lektura} – ${p.lekturaArg}`,
    p.inny && `2. ${p.inny} – ${p.innyArg}`,
    p.kontekst && `Kontekst (${p.kontekstTyp}): ${p.kontekst}`,
    p.wniosek && `Wniosek: ${p.wniosek}`,
  ]
    .filter(Boolean)
    .join('\n');
}

function Field({ id, label, hint, value, onChange, rows = 3, placeholder }: { id: string; label: string; hint?: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint ? <span className="hint">{hint}</span> : null}
      <textarea id={id} className="textarea" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={1500} />
    </div>
  );
}

export function EssayPlanForm({ t, plan, onChange }: { t: AppTask; plan: EssayPlan; onChange: (p: EssayPlan) => void }) {
  const motifs = useMotifs();
  const topic = topicText(t);
  const found = useMemo(() => motifsForTopic(topic, motifs), [topic, motifs]);
  const [showAll, setShowAll] = useState(false);
  const set = (k: keyof EssayPlan) => (v: string) => onChange({ ...plan, [k]: v });
  const suggestions = useMemo(() => {
    const seen = new Set<string>();
    const out: { bookId: string; title: string; motif: string; text: string }[] = [];
    for (const m of found) for (const u of m.uses) if (!seen.has(u.bookId)) {
      seen.add(u.bookId);
      out.push({ bookId: u.bookId, title: u.title, motif: m.name, text: u.text });
    }
    return out;
  }, [found]);
  const checks = planChecks(plan);
  const ok = checks.filter((c) => c.ok).length;
  const lektury = BOOKS.filter((b) => b.obowiazkowa);
  const picked = suggestions.find((s) => s.title === plan.lektura);
  return (
    <div className="stack essay-plan">
      <section className="card stack-2">
        <span className="eyebrow">Temat</span>
        <p className="ep-topic">{topic}</p>
        {found.length ? <span className="small muted">Motywy w temacie: {found.map((m) => m.name.toLowerCase()).join(', ')}</span> : null}
      </section>

      <Field id="ep-teza" label="1. Teza" hint="Odpowiedz wprost na pytanie z tematu, jednym zdaniem." value={plan.teza} onChange={set('teza')} rows={2} placeholder="Np. Bunt bywa konieczny, ale zawsze ma swoją cenę, którą płaci buntownik i jego bliscy." />

      <div className="field">
        <label htmlFor="ep-lek">2. Lektura obowiązkowa</label>
        {suggestions.length ? (
          <div className="ep-sugg">
            <span className="hint">Pasują do tematu (z mapy motywów):</span>
            <div className="chips" style={{ flexWrap: 'wrap' }}>
              {(showAll ? suggestions : suggestions.slice(0, 6)).map((s) => (
                <button key={s.bookId} type="button" className={`chip${plan.lektura === s.title ? ' on' : ''}`} onClick={() => onChange({ ...plan, lektura: s.title })}>
                  {s.title} <span className="muted">· {s.motif.toLowerCase()}</span>
                </button>
              ))}
              {suggestions.length > 6 && !showAll ? (
                <button type="button" className="chip" onClick={() => setShowAll(true)}>
                  +{suggestions.length - 6}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
        <select id="ep-lek" className="input" value={plan.lektura} onChange={(e) => set('lektura')(e.target.value)}>
          <option value="">Wybierz lekturę…</option>
          {lektury.map((b) => (
            <option key={b.id} value={b.tytul}>
              {b.tytul} ({b.autor})
            </option>
          ))}
        </select>
        {picked ? (
          <p className="small ep-tip">
            <Icon name="info" size={16} /> {picked.text.replace(/\*/g, '')}
          </p>
        ) : null}
      </div>
      <Field id="ep-lekarg" label="Argument z lektury" hint="Konkretna scena, postać, decyzja i co pokazuje w związku z tezą." value={plan.lekturaArg} onChange={set('lekturaArg')} />

      <Field id="ep-inny" label="3. Inny utwór literacki" hint="Może to być druga lektura albo utwór spoza listy." value={plan.inny} onChange={set('inny')} rows={1} />
      <Field id="ep-innyarg" label="Argument z innego utworu" value={plan.innyArg} onChange={set('innyArg')} />

      <div className="field">
        <label htmlFor="ep-ktyp">4. Kontekst</label>
        <select id="ep-ktyp" className="input" value={plan.kontekstTyp} onChange={(e) => set('kontekstTyp')(e.target.value)}>
          <option value="">Rodzaj kontekstu…</option>
          {CONTEXTS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <Field id="ep-kont" label="Jak kontekst pogłębia argument" value={plan.kontekst} onChange={set('kontekst')} rows={2} />

      <Field id="ep-wn" label="5. Wniosek" hint="Wróć do tezy innymi słowami i dodaj jedną refleksję." value={plan.wniosek} onChange={set('wniosek')} rows={2} />

      <section className="card stack-2" aria-live="polite">
        <h3 style={{ margin: 0 }}>
          Plan według wymagań CKE: <span className="tnum">{ok} z {checks.length}</span>
        </h3>
        <ul className="checklist">
          {checks.map((c) => (
            <li key={c.label} className={c.ok ? 'ok' : 'todo'}>
              <Icon name={c.ok ? 'ok' : 'zle'} size={20} />
              <span>
                <strong>{c.label}</strong>
                {c.ok ? null : <span className="small muted"> {c.tip}</span>}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

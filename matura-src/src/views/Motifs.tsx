// Mapa motywów: wybierasz motyw (albo wpisujesz słowo) i widzisz lektury z gotowym
// „jak to wykorzystać” do wypracowania i ustnego.

import { useMemo, useState } from 'react';
import { BOOKS, bookById } from '../store/books';
import { buildMotifs, norm, type Motif } from '../logic/motifs';
import { MathText } from '../ui/MathText';
import { Icon } from '../ui/icons';
import { go } from '../ui/router';

let cache: Motif[] | null = null;
export function useMotifs(): Motif[] {
  return useMemo(() => (cache ??= buildMotifs(BOOKS, bookById)), []);
}

export function MotifUses({ m, limit }: { m: Motif; limit?: number }) {
  const list = limit ? m.uses.slice(0, limit) : m.uses;
  return (
    <div className="card flush list">
      {list.map((u, i) => (
        <button type="button" key={`${u.bookId}-${i}`} className="li motif-use" onClick={() => go({ name: 'lektura', id: u.bookId })}>
          <span className="grow">
            <b>{u.title}</b> <span className="small muted">{u.author}</span>
            {u.label ? <span className="small motif-label">{u.label}</span> : null}
            <MathText className="small" text={u.text} />
          </span>
          <Icon name="dalej" />
        </button>
      ))}
    </div>
  );
}

export function MotifsView() {
  const motifs = useMotifs();
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const query = norm(q.trim());
  const search = useMemo(() => {
    if (query.length < 3) return null;
    const hits: Motif = { id: 'szukaj', name: `Wyniki dla „${q.trim()}”`, uses: [] };
    for (const m of motifs) for (const u of m.uses) if (norm(`${u.label} ${u.text}`).includes(query) && !hits.uses.some((x) => x.bookId === u.bookId && x.label === u.label)) hits.uses.push(u);
    return hits;
  }, [query, q, motifs]);
  const m = motifs.find((x) => x.id === sel) ?? null;
  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <div className="row">
        <button type="button" className="btn btn-icon" aria-label="Wróć do lektur" onClick={() => go('#lektury')}>
          <Icon name="wstecz" />
        </button>
        <h1 className="grow">Motywy w lekturach</h1>
      </div>
      <p className="muted small">Wybierz motyw z tematu wypracowania albo pytania na ustny. Przy każdej lekturze jest scena lub sposób, w jaki ją wykorzystać.</p>
      <div className="lk-search">
        <Icon name="szukaj" size={20} />
        <input className="input" aria-label="Szukaj motywu lub słowa" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Szukaj: np. samotność, matka, bunt" />
      </div>
      {search ? (
        search.uses.length ? (
          <MotifUses m={search} />
        ) : (
          <p className="muted">Nic nie znaleziono. Spróbuj krótszego słowa.</p>
        )
      ) : (
        <>
          <div className="chips motif-chips" role="listbox" aria-label="Motywy">
            {motifs.map((x) => (
              <button type="button" key={x.id} role="option" aria-selected={sel === x.id} className={`chip${sel === x.id ? ' on' : ''}`} onClick={() => setSel(sel === x.id ? null : x.id)}>
                {x.name} <span className="muted tnum">{new Set(x.uses.map((u) => u.bookId)).size}</span>
              </button>
            ))}
          </div>
          {m ? (
            <section className="stack-2">
              <h2>{m.name}</h2>
              <MotifUses m={m} />
            </section>
          ) : (
            <p className="small muted">Liczba przy motywie to liczba lektur.</p>
          )}
        </>
      )}
    </div>
  );
}

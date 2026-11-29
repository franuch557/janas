// Notatki i zakładki ucznia: przycisk przy zadaniu, lekturze i lekcji teorii
// oraz jedna lista „Moje notatki”. Zapis w data.notes (synchronizowany z kontem).

import { useEffect, useMemo, useRef, useState } from 'react';
import type { UserNote } from '../model';
import { useStore } from '../store/AppStore';
import { Empty, Segmented, Sheet } from '../ui/common';
import { Icon } from '../ui/icons';
import { go } from '../ui/router';

const live = (n: UserNote | undefined) => !!n && (n.bookmark || n.text.trim().length > 0);

export function useNote(key: string) {
  const { data, updateData } = useStore();
  const note = data.notes?.[key];
  const save = (title: string, patch: Partial<Pick<UserNote, 'text' | 'bookmark'>>) =>
    updateData((d) => {
      const prev = d.notes?.[key];
      const next: UserNote = { key, title, text: prev?.text ?? '', bookmark: prev?.bookmark ?? false, ...patch, at: Date.now() };
      return { ...d, notes: { ...(d.notes ?? {}), [key]: next } };
    });
  return { note: live(note) ? note : undefined, save };
}

/** Dwa małe przyciski: zakładka i notatka. `title` trafia na listę notatek. */
export function NoteButtons({ noteKey, title }: { noteKey: string; title: string }) {
  const { note, save } = useNote(noteKey);
  const { toast } = useStore();
  const [open, setOpen] = useState(false);
  const marked = !!note?.bookmark;
  const hasText = !!note?.text.trim();
  return (
    <>
      <button
        type="button"
        className={`btn btn-icon note-btn${marked ? ' on' : ''}`}
        aria-pressed={marked}
        aria-label={marked ? 'Usuń zakładkę' : 'Dodaj zakładkę'}
        title={marked ? 'Usuń zakładkę' : 'Dodaj zakładkę'}
        onClick={() => {
          save(title, { bookmark: !marked });
          toast(marked ? 'Usunięto zakładkę.' : 'Dodano do zakładek. Znajdziesz je w „Moje notatki”.');
        }}
      >
        <Icon name="zakladka" />
      </button>
      <button type="button" className={`btn btn-icon note-btn${hasText ? ' on' : ''}`} aria-label={hasText ? 'Twoja notatka' : 'Dodaj notatkę'} title={hasText ? 'Twoja notatka' : 'Dodaj notatkę'} onClick={() => setOpen(true)}>
        <Icon name="notatka" />
      </button>
      {open ? <NoteSheet title={title} initial={note?.text ?? ''} onSave={(text) => save(title, { text })} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function NoteSheet({ title, initial, onSave, onClose }: { title: string; initial: string; onSave: (t: string) => void; onClose: () => void }) {
  const [text, setText] = useState(initial);
  const saved = useRef(initial);
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = setTimeout(() => area.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);
  // zapis w trakcie pisania (co sekundę) i przy zamknięciu
  useEffect(() => {
    if (text === saved.current) return;
    const t = setTimeout(() => {
      saved.current = text;
      onSave(text);
    }, 800);
    return () => clearTimeout(t);
  }, [text, onSave]);
  const close = () => {
    if (text !== saved.current) onSave(text);
    onClose();
  };
  return (
    <Sheet title="Notatka" onClose={close}>
      <p className="small muted" style={{ marginTop: 0 }}>
        {title}
      </p>
      <textarea ref={area} className="textarea" style={{ minHeight: 180 }} value={text} onChange={(e) => setText(e.target.value)} maxLength={4000} aria-label="Treść notatki" placeholder="Co chcesz zapamiętać? Np. wzór, pułapka, cytat, pytanie do korepetytora." />
      <div className="row" style={{ gap: 8, marginTop: 12 }}>
        <button type="button" className="btn btn-primary" onClick={close}>
          Gotowe
        </button>
        {text ? (
          <button type="button" className="btn btn-quiet" onClick={() => setText('')}>
            Wyczyść
          </button>
        ) : null}
      </div>
    </Sheet>
  );
}

const KIND: Record<string, string> = { zadanie: 'Zadania', plan: 'Plany wypracowań', lektura: 'Lektury', teoria: 'Teoria' };

function open(key: string) {
  const i = key.indexOf(':');
  const kind = key.slice(0, i);
  const id = key.slice(i + 1);
  if (kind === 'zadanie') go({ name: 'zadanie', id });
  else if (kind === 'lektura') go({ name: 'lektura', id });
  else if (kind === 'teoria') go({ name: 'teoria', topic: id });
  else if (kind === 'plan') go({ name: 'wypracowanie', id });
}

export function NotesView() {
  const { data } = useStore();
  const [f, setF] = useState<'wszystkie' | 'notatki' | 'zakładki'>('wszystkie');
  const [q, setQ] = useState('');
  const all = useMemo(() => Object.values(data.notes ?? {}).filter(live).sort((a, b) => b.at - a.at), [data.notes]);
  const list = all.filter(
    (n) => (f === 'wszystkie' || (f === 'zakładki' ? n.bookmark : n.text.trim())) && (!q.trim() || `${n.title} ${n.text}`.toLowerCase().includes(q.trim().toLowerCase())),
  );
  const groups = Object.keys(KIND).map((k) => ({ k, items: list.filter((n) => n.key.startsWith(`${k}:`)) })).filter((g) => g.items.length);
  return (
    <div className="page" style={{ maxWidth: 760 }}>
      <h1 className="ptitle">Moje notatki</h1>
      {all.length === 0 ? (
        <Empty text="Nie masz jeszcze notatek ani zakładek. Przy zadaniu, lekturze albo lekcji teorii stuknij ikonę zakładki lub notatki." action={{ label: 'Przejdź do zadań', run: () => go('#zadania') }} />
      ) : (
        <>
          <div className="lk2-tools">
            <div className="lk-search">
              <Icon name="szukaj" size={20} />
              <input className="input" aria-label="Szukaj w notatkach" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Szukaj w notatkach" />
            </div>
            <Segmented label="Pokaż" options={['wszystkie', 'notatki', 'zakładki'] as const} value={f} onChange={setF} />
          </div>
          {groups.length === 0 ? <p className="muted">Nic nie pasuje do filtrów.</p> : null}
          {groups.map((g) => (
            <section key={g.k} className="stack-2">
              <h2>{KIND[g.k]}</h2>
              <div className="card flush list">
                {g.items.map((n) => (
                  <button type="button" key={n.key} className="li note-li" onClick={() => open(n.key)}>
                    <span className="grow">
                      <span className="row" style={{ gap: 6 }}>
                        {n.bookmark ? <Icon name="zakladka" size={16} /> : null}
                        <b>{n.title}</b>
                      </span>
                      {n.text.trim() ? <span className="note-text small">{n.text}</span> : null}
                      <span className="small muted">{new Date(n.at).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })}</span>
                    </span>
                    <Icon name="dalej" />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

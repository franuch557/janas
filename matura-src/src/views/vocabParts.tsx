// Talie słownictwa z angielskiego na stronie teorii: podgląd i dodanie do fiszek jednym przyciskiem.

import { useState } from 'react';
import { VOCAB, type VocabDeck } from '../data/slownictwo';
import { newId, useStore } from '../store/AppStore';
import { Icon } from '../ui/icons';

const deckId = (v: VocabDeck) => `slownictwo-${v.id}`;

export function VocabDecks() {
  const { data, updateData, today, toast } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const added = new Set(data.cards.filter((c) => !c.deleted).map((c) => c.deck));
  const add = (decks: VocabDeck[]) => {
    const todo = decks.filter((v) => !added.has(deckId(v)));
    if (!todo.length) return;
    const now = Date.now();
    let i = 0;
    updateData((d) => ({
      ...d,
      cards: [
        ...d.cards,
        ...todo.flatMap((v) =>
          v.words.map(([front, back, example]) => ({ id: newId('f'), subj: 'ang-p' as const, deck: deckId(v), deckName: `Słownictwo: ${v.name}`, front, back, example, step: 0, due: today, reviews: 0, at: now + i++ })),
        ),
      ],
    }));
    toast(todo.length === 1 ? `Dodano talię „${todo[0].name}” do fiszek.` : `Dodano ${todo.length} talii do fiszek.`);
  };
  const left = VOCAB.filter((v) => !added.has(deckId(v)));
  return (
    <section className="stack-2 vocab">
      <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>Talie słownictwa ({VOCAB.length})</h2>
        {left.length ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => add(left)}>
            Dodaj wszystkie do fiszek
          </button>
        ) : (
          <span className="small" style={{ color: 'var(--dobrze)', fontWeight: 600 }}>
            Wszystkie są w fiszkach
          </span>
        )}
      </div>
      <div className="card flush list">
        {VOCAB.map((v) => {
          const has = added.has(deckId(v));
          const isOpen = open === v.id;
          return (
            <div key={v.id} className="li static vocab-deck">
              <button type="button" className="vocab-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : v.id)}>
                <Icon name={isOpen ? 'gora' : 'dol'} size={18} />
                <span className="grow">
                  <b>{v.name}</b> <span className="small muted">{v.words.length} słów</span>
                </span>
              </button>
              {has ? (
                <span className="small muted">
                  <Icon name="ok" size={16} /> w fiszkach
                </span>
              ) : (
                <button type="button" className="btn btn-quiet btn-sm" onClick={() => add([v])}>
                  <Icon name="plus" size={16} /> Dodaj
                </button>
              )}
              {isOpen ? (
                <dl className="vocab-list" lang="en">
                  {v.words.map(([en, pl, ex]) => (
                    <div key={en}>
                      <dt>{en}</dt>
                      <dd>
                        <span lang="pl">{pl}</span>
                        <br />
                        <i className="small muted">{ex}</i>
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

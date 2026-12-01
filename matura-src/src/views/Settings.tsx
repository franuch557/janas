import { AccountSection } from './accountParts';
import { LessonsEditor } from './lessonsParts';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_LOOK, SUBJECTS, type LocalData, type Look, type Stan } from '../model';
import { useStore } from '../store/AppStore';
import { parseLocal } from '../store/local';
import { capitalize, dayName, fmtDayMonth } from '../logic/dates';
import { Banner, Confirm, Segmented, Switch, TimeSelect } from '../ui/common';
import { useSyncInfo } from '../App';
import { Icon } from '../ui/icons';
import { askNotifications, notificationsSupported } from './reminder';
import { OfflineSection } from './offlineParts';

export const MINUTES = [0, 15, 30, 45, 60, 90] as const;
const WEEK_GOALS = [0, 180, 300, 420, 600] as const;
const ACCENTS: [Look['accent'], string, string][] = [
  ['kobalt', 'Kobalt', '#2f55f5'],
  ['zielony', 'Zielony', '#0f8a5f'],
  ['fiolet', 'Fiolet', '#6d45dc'],
  ['pomarancz', 'Pomarańcz', '#c95a0c'],
  ['roz', 'Róż', '#cc2f6c'],
  ['morski', 'Morski', '#0a8396'],
];
export const START_CARDS: [string, string][] = [
  ['powtorki', 'Powtórki'],
  ['kamienie', 'Nowe kamienie milowe'],
  ['tydzien', 'Ten tydzień i cel tygodnia'],
  ['egzaminy', 'Do matury (odliczanie)'],
  ['prognoza', 'Prognoza wyniku'],
  ['raport', 'Raport tygodnia'],
];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export function weekHours(dm: number[]): string {
  const h = dm.reduce((a, b) => a + b, 0) / 60;
  const r = Math.round(h * 2) / 2;
  const word = !Number.isInteger(r) ? 'godziny' : r === 1 ? 'godzina' : r % 10 >= 2 && r % 10 <= 4 && (r % 100 < 12 || r % 100 > 14) ? 'godziny' : 'godzin';
  return `Około ${String(r).replace('.', ',')} ${word} tygodniowo.`;
}

function Row({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="li static" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
      <div className="row-between">
        <span style={{ fontWeight: 600 }}>{label}</span>
      </div>
      {children}
      {hint ? <span className="hint">{hint}</span> : null}
    </div>
  );
}

export function SettingsView() {
  const { data, updateStan, toast, resetAll, importData, retrySync, sync, today } = useStore();
  const s = data.stan;
  const info = useSyncInfo();
  const [confirmReset, setConfirmReset] = useState(false);
  const [importErr, setImportErr] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const set = (fn: (s: Stan) => Stan) => updateStan(fn);
  const look = s.look ?? DEFAULT_LOOK;
  const setLook = (patch: Partial<Look>) => set((st) => ({ ...st, look: { ...(st.look ?? DEFAULT_LOOK), ...patch } }));
  const recalcToast = () =>
    toast('Zmieniono czas nauki.', {
      label: 'Przelicz plan od dziś',
      run: () => updateStan((st) => ({ ...st, overrides: Object.fromEntries(Object.entries(st.overrides).filter(([k]) => k < today)) })),
    });

  // Kopia do pliku przez capability `downloads` artefaktu (bez niej przycisku nie ma).
  const [downloads, setDownloads] = useState<{ save(r: { filename: string; data: string }): Promise<unknown> } | null>(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const c = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
        const dl = c?.use ? await c.use('downloads') : null;
        if (alive) setDownloads((dl as typeof downloads) ?? null);
      } catch {
        if (alive) setDownloads(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  // poza artefaktem (strona na GitHub Pages) zwykłe pobranie pliku
  const standalone = !(window as unknown as { claude?: unknown }).claude;
  const exportData = async () => {
    if (!downloads) {
      if (!standalone) return;
      const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `matura2027-kopia-${today}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      return;
    }
    try {
      await downloads.save({ filename: `matura2027-kopia-${today}.json`, data: JSON.stringify(data) });
    } catch (e) {
      const code = (e as { code?: string })?.code;
      if (code !== 'declined') toast('Nie udało się zapisać kopii.');
    }
  };
  const importFile = async (f: File | undefined) => {
    if (!f) return;
    setImportErr(null);
    try {
      const txt = await f.text();
      const parsed: LocalData = parseLocal(txt, today);
      if (!parsed.events.length && !parsed.stan.onboarded) throw new Error('pusty');
      importData(parsed);
      toast('Wczytano kopię. Wyniki połączono z obecnymi.');
    } catch {
      setImportErr('Ten plik nie jest kopią danych aplikacji.');
    }
  };

  return (
    <div className="page settings-page" style={{ maxWidth: 720 }}>
      <h1 className="ptitle">Ustawienia</h1>
      <section className="stack set-group">
        <h2>Przedmioty i egzaminy</h2>
        <div className="card flush list">
          {SUBJECTS.map((x) => (
            <label className="checkrow" key={x.id}>
              <input type="checkbox" checked={s.enabled[x.id]} onChange={(e) => set((st) => ({ ...st, enabled: { ...st.enabled, [x.id]: e.target.checked } }))} />
              <span className="grow">{x.name}</span>
              <span className="small muted tnum">{fmtDayMonth(x.examDate)} 2027</span>
            </label>
          ))}
        </div>
        <p className="set-hint">Harmonogram CKE na 2027 rok, termin główny, godz. 9:00. Plan obejmuje tylko zaznaczone przedmioty.</p>
      </section>

      <section className="stack set-group">
        <h2>Plan i czas nauki</h2>
        <div className="card flush list">
          <Row label="Czas nauki w dni tygodnia" hint={weekHours(s.dayMinutes)}>
            <div className="stack">
              {ORDER.map((wd) => (
                <div key={wd} className="day-min">
                  <span className="small">{capitalize(dayName(wd))}</span>
                  <Segmented
                    full
                    label={`Minuty nauki: ${dayName(wd)}`}
                    options={MINUTES}
                    value={s.dayMinutes[wd] as (typeof MINUTES)[number]}
                    onChange={(v) => {
                      set((st) => ({ ...st, dayMinutes: st.dayMinutes.map((m, i) => (i === wd ? v : m)) }));
                      recalcToast();
                    }}
                  />
                </div>
              ))}
            </div>
          </Row>
          <Row label="Cel tygodniowy" hint={s.weekGoal ? `Własny cel: ${String(Math.round((s.weekGoal / 60) * 10) / 10).replace('.', ',')} h. Pasek jest na Starcie w karcie „Ten tydzień”.` : 'Cel to suma minut z dni tygodnia powyżej. Pasek jest na Starcie w karcie „Ten tydzień”.'}>
            <Segmented
              full
              label="Cel tygodniowy"
              options={WEEK_GOALS}
              value={(s.weekGoal ?? 0) as (typeof WEEK_GOALS)[number]}
              onChange={(v) => set((st) => ({ ...st, weekGoal: v || null }))}
              render={(v) => (v ? `${v / 60} h` : 'z planu')}
            />
          </Row>
          <div className="li static" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
            <span style={{ fontWeight: 600 }}>Korepetycje</span>
            <span className="small muted">Plan liczy je jako naukę przedmiotu: tego dnia daje z niego mniej zadań.</span>
            <LessonsEditor stan={s} set={set} />
          </div>
          <div className="li static" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <div className="switch-row">
              <span style={{ fontWeight: 600 }}>Przypominaj o nauce</span>
              <Switch
                checked={s.reminder.enabled}
                onChange={(v) => {
                  set((st) => ({ ...st, reminder: { ...st.reminder, enabled: v } }));
                  if (v) void askNotifications();
                }}
                label="Przypominaj o nauce"
              />
            </div>
            <span className="hint">
              {notificationsSupported()
                ? 'Po tej godzinie, jeśli dziś nic nie zrobisz, dostaniesz powiadomienie (gdy przeglądarka pozwala).'
                : 'Ta przeglądarka nie pokazuje powiadomień. Postęp dnia widać na Starcie w karcie „Ten tydzień”.'}
            </span>
          </div>
          <div className="li static">
            <span className="grow" style={{ fontWeight: 600 }}>
              Godzina
            </span>
            <TimeSelect id="rem-time" label="Godzina przypomnienia" value={s.reminder.time} disabled={!s.reminder.enabled} onChange={(v) => set((st) => ({ ...st, reminder: { ...st.reminder, time: v } }))} />
          </div>
        </div>
      </section>

      <section className="stack set-group">
        <h2>Wygląd</h2>
        <div className="card flush list">
          <Row label="Motyw">
            <Segmented label="Motyw" options={['jasny', 'ciemny', 'system'] as const} value={s.theme} onChange={(v) => set((st) => ({ ...st, theme: v }))} render={(v) => (v === 'system' ? 'systemowy' : v)} />
          </Row>
          <Row label="Rozmiar tekstu">
            <Segmented label="Rozmiar tekstu" options={['normalny', 'duży'] as const} value={s.textSize} onChange={(v) => set((st) => ({ ...st, textSize: v }))} />
          </Row>
          <Row label="Kolor akcentu">
            <div className="accent-row" role="radiogroup" aria-label="Kolor akcentu">
              {ACCENTS.map(([id, name, color]) => (
                <button key={id} type="button" role="radio" aria-checked={look.accent === id} aria-label={name} title={name} className="accent-dot" style={{ background: color }} onClick={() => setLook({ accent: id })} />
              ))}
            </div>
          </Row>
          <Row label="Kolory tła" hint="Ciepły to kolor papieru, pastelowy jest chłodniejszy i lżejszy, kontrastowy jest najczytelniejszy w słońcu.">
            <Segmented label="Kolory tła" options={['standard', 'cieply', 'pastel', 'kontrast'] as const} value={look.palette} onChange={(v) => setLook({ palette: v })} render={(v) => ({ standard: 'zwykłe', cieply: 'ciepłe', pastel: 'pastelowe', kontrast: 'kontrast' })[v]} />
          </Row>
          <Row label="Odstępy">
            <Segmented label="Odstępy" options={['zwarta', 'normalna', 'luzna'] as const} value={look.density} onChange={(v) => setLook({ density: v })} render={(v) => ({ zwarta: 'mniejsze', normalna: 'zwykłe', luzna: 'większe' })[v]} />
          </Row>
          <Row label="Czcionka tekstów i zadań" hint="„Czytelna” (Atkinson Hyperlegible) jest zaprojektowana dla łatwego czytania.">
            <Segmented label="Czcionka tekstów" options={['czytelna', 'zwykla', 'szeryfowa'] as const} value={look.font} onChange={(v) => setLook({ font: v })} render={(v) => ({ czytelna: 'czytelna', zwykla: 'zwykła', szeryfowa: 'szeryfowa' })[v]} />
          </Row>
          <Row label="Karty na Starcie">
            <div className="stack-2">
              {START_CARDS.map(([id, name]) => (
                <label key={id} className="switch-row">
                  <span>{name}</span>
                  <Switch checked={!look.hidden.includes(id)} onChange={(v) => setLook({ hidden: v ? look.hidden.filter((x) => x !== id) : [...look.hidden, id] })} label={name} />
                </label>
              ))}
              <label className="switch-row">
                <span>„Mam chwilę” nad kolejką na dziś</span>
                <Switch checked={look.quickTop} onChange={(v) => setLook({ quickTop: v })} label="Mam chwilę nad kolejką" />
              </label>
            </div>
          </Row>
        </div>
      </section>

      <OfflineSection />
      <AccountSection />
      <section className="stack set-group">
        <h2>Zapis i kopie</h2>
        <div className="card flush list">
          <div className="li static">
            <span style={{ color: info.color }}>
              <Icon name={info.icon} />
            </span>
            <span className="grow">
              <span style={{ fontWeight: 600 }}>Synchronizacja</span>
              <br />
              <span className="small muted">
                {sync.state === 'lokalnie' ? 'Wyniki są zapisywane na tym urządzeniu.' : `${info.text}. Telefon i komputer mają te same dane.`}
              </span>
            </span>
            {sync.state === 'blad' || sync.state === 'offline' ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={retrySync}>
                Spróbuj ponownie
              </button>
            ) : null}
          </div>
          {downloads || standalone ? (
            <button type="button" className="li" onClick={() => void exportData()}>
              <span className="grow" style={{ fontWeight: 600 }}>
                Eksportuj kopię
              </span>
              <Icon name="dalej" />
            </button>
          ) : null}
          <button type="button" className="li" onClick={() => file.current?.click()}>
            <span className="grow" style={{ fontWeight: 600 }}>
              Importuj kopię
            </span>
            <Icon name="dalej" />
          </button>
          <input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} onChange={(e) => void importFile(e.target.files?.[0])} />
        </div>
        {importErr ? <Banner tone="bad">{importErr}</Banner> : null}
        {sync.message && (sync.state === 'blad' || sync.state === 'offline') ? <Banner tone="bad" icon="chmuraBlad">{sync.message}</Banner> : null}
      </section>

      <div className="set-danger">
        <button type="button" className="btn btn-danger" onClick={() => setConfirmReset(true)}>
          Usuń wszystkie dane
        </button>
      </div>
      {confirmReset ? (
        <Confirm
          title="Usunąć wszystkie dane?"
          text="Wyniki znikną ze wszystkich urządzeń."
          ok="Usuń dane"
          danger
          onCancel={() => setConfirmReset(false)}
          onOk={() => {
            setConfirmReset(false);
            void resetAll().then(() => toast('Usunięto wszystkie dane.'));
          }}
        />
      ) : null}
    </div>
  );
}

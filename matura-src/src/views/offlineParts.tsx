// Ustawienia: instalacja na iPhonie i pobranie wszystkiego do pracy bez internetu.

import { useEffect, useRef, useState } from 'react';
import { clearOffline, downloadAll, fmtMb, isInstalled, isIos, offlineEnabled, offlineStan, storageInfo, type OfflineStan } from '../logic/offline';
import { Banner, Confirm } from '../ui/common';
import { Icon } from '../ui/icons';

export function InstallHint() {
  if (!offlineEnabled() || isInstalled()) return null;
  return (
    <div className="li static install-hint" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
      <span style={{ fontWeight: 600 }}>Zainstaluj na telefonie</span>
      {isIos() ? (
        <ol className="small install-steps">
          <li>Otwórz tę stronę w Safari.</li>
          <li>
            Stuknij <b>Udostępnij</b> <Icon name="udostepnij" size={16} /> na dole ekranu.
          </li>
          <li>
            Wybierz <b>Do ekranu początkowego</b> i <b>Dodaj</b>.
          </li>
        </ol>
      ) : (
        <span className="small muted">W menu przeglądarki wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”.</span>
      )}
      <span className="hint">Zainstalowana aplikacja otwiera się na pełnym ekranie, działa bez internetu i może wysyłać przypomnienia.</span>
    </div>
  );
}

export function OfflineSection() {
  const [st, setSt] = useState<OfflineStan | null>(null);
  const [space, setSpace] = useState<{ usage: number; quota: number } | null>(null);
  const [prog, setProg] = useState<{ done: number; total: number } | null>(null);
  const [msg, setMsg] = useState<{ tone: 'info' | 'bad'; text: string } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const ctrl = useRef<AbortController | null>(null);
  const refresh = () => {
    void offlineStan().then(setSt);
    void storageInfo().then(setSpace);
  };
  useEffect(() => {
    refresh();
    return () => ctrl.current?.abort();
  }, []);
  if (!offlineEnabled()) return null;

  const start = async () => {
    setMsg(null);
    const c = new AbortController();
    ctrl.current = c;
    try {
      const failed = await downloadAll((done, total) => setProg({ done, total }), c.signal);
      if (c.signal.aborted) setMsg({ tone: 'bad', text: 'Przerwano. Pobrane pliki zostają, możesz dokończyć później.' });
      else if (failed) setMsg({ tone: 'bad', text: `Nie udało się pobrać ${failed} plików. Sprawdź internet i kliknij jeszcze raz, dobierze tylko brakujące.` });
      else setMsg({ tone: 'info', text: 'Gotowe. Wszystkie arkusze, obrazy i nagrania działają bez internetu.' });
    } catch {
      setMsg({ tone: 'bad', text: 'Nie udało się zacząć pobierania. Sprawdź internet.' });
    }
    ctrl.current = null;
    setProg(null);
    refresh();
  };

  const full = st && st.have >= st.total;
  const pctDone = prog ? Math.round((prog.done / Math.max(1, prog.total)) * 100) : st ? Math.round((st.haveBytes / Math.max(1, st.bytes)) * 100) : 0;
  return (
    <section className="stack set-group">
      <h2>Telefon i offline</h2>
      <div className="card flush list">
        <InstallHint />
        <div className="li static" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
          <div className="row-between">
            <span style={{ fontWeight: 600 }}>Wszystko bez internetu</span>
            <span className="small muted tnum">{st ? `${fmtMb(prog ? prog.done : st.haveBytes)} z ${fmtMb(st.bytes)}` : ''}</span>
          </div>
          <span className="small muted">
            Zadania, teoria, lektury, fiszki i plan działają offline od razu. Tu pobierzesz też obrazy wszystkich arkuszy CKE i nagrania do słuchania.
          </span>
          <div className="lk2-bar" aria-hidden="true">
            <i style={{ width: `${pctDone}%`, background: full ? 'var(--dobrze)' : 'var(--atrament)' }} />
          </div>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            {prog ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => ctrl.current?.abort()}>
                Przerwij ({pctDone}%)
              </button>
            ) : full ? (
              <span className="small" style={{ color: 'var(--dobrze)', fontWeight: 600 }}>
                <Icon name="ok" size={16} /> Wszystko pobrane
              </span>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => void start()} disabled={!st}>
                {st && st.have > 0 ? 'Dokończ pobieranie' : 'Pobierz wszystko'}
              </button>
            )}
            {st && st.have > 0 && !prog ? (
              <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirmClear(true)}>
                Usuń pobrane
              </button>
            ) : null}
          </div>
          <span className="hint">
            Pobieraj na Wi-Fi i nie zamykaj aplikacji do końca.
            {space ? ` Zajęte miejsce: ${fmtMb(space.usage)}.` : ''}
          </span>
        </div>
      </div>
      {msg ? <Banner tone={msg.tone}>{msg.text}</Banner> : null}
      {confirmClear ? (
        <Confirm
          title="Usunąć pobrane pliki?"
          text="Obrazy arkuszy i nagrania znikną z telefonu. Twoje wyniki zostają. Otwarte arkusze pobiorą się znowu przy otwarciu."
          ok="Usuń pliki"
          danger
          onCancel={() => setConfirmClear(false)}
          onOk={() => {
            setConfirmClear(false);
            void clearOffline().then(refresh);
          }}
        />
      ) : null}
    </section>
  );
}

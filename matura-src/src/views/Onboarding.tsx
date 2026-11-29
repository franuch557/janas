import { LessonsEditor } from './lessonsParts';
import { useState } from 'react';
import { SUBJECTS, type SubjectId } from '../model';
import { useStore } from '../store/AppStore';
import { DIAGNOSIS_MINUTES } from '../logic/diagnosis';
import { zadan } from '../logic/format';
import { Segmented, Switch, SubjectTag, TimeSelect } from '../ui/common';
import { TARGET_OPTIONS } from '../logic/tiers';
import { fmtDayMonth } from '../logic/dates';
import { go } from '../ui/router';
import { askNotifications, notificationsSupported } from './reminder';
import { weekHours } from './Settings';

const OPTS = [15, 30, 45, 60, 90] as const;
const STEPS = ['Przedmioty', 'Czas nauki', 'Cel i diagnoza'];

export function Onboarding() {
  const { data, updateStan, d, ready } = useStore();
  const s = data.stan;
  const [step, setStep] = useState(1);
  const weekday = s.dayMinutes[1] as (typeof OPTS)[number];
  const weekend = s.dayMinutes[6] as (typeof OPTS)[number];
  const finish = (to: string) => {
    updateStan((st) => ({ ...st, onboarded: true }));
    go(to, true);
  };
  const enabled = SUBJECTS.filter((x) => s.enabled[x.id]);
  const firstDiag = (['mat-p', 'mat-r', 'pol-p', 'ang-p'] as SubjectId[]).find((id) => s.enabled[id] && d.diagnosis[id].enough);
  const firstName = SUBJECTS.find((x) => x.id === firstDiag)?.genitive;

  if (!ready) {
    return (
      <div className="onb">
        <p className="muted" aria-busy="true">
          Ładowanie…
        </p>
      </div>
    );
  }
  return (
    <div className="onb">
      <div className="row-between onb-top">
        <ol className="onb-steps" aria-label="Kroki">
          {STEPS.map((n, k) => (
            <li key={n} className={k + 1 === step ? 'on' : k + 1 < step ? 'done' : undefined} aria-current={k + 1 === step ? 'step' : undefined}>
              <span className="onb-n tnum">{k + 1}</span>
              <span className="onb-l">{n}</span>
            </li>
          ))}
        </ol>
        {step < 3 ? (
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => finish('#start')}>
            Pomiń
          </button>
        ) : null}
      </div>
      <div className="onb-body onb-card">
        {step === 1 ? (
          <>
            <h1>Z czego zdajesz maturę?</h1>
            <p className="muted">Plan obejmie tylko zaznaczone przedmioty. Zmienisz to później w ustawieniach.</p>
            <div className="card flush">
              {SUBJECTS.map((x) => (
                <label className="checkrow" key={x.id}>
                  <input type="checkbox" checked={s.enabled[x.id]} onChange={(e) => updateStan((st) => ({ ...st, enabled: { ...st.enabled, [x.id]: e.target.checked } }))} />
                  <span className="grow">{x.name}</span>
                  <span className="small muted tnum">{fmtDayMonth(x.examDate)}</span>
                </label>
              ))}
            </div>
          </>
        ) : step === 2 ? (
          <>
            <h1>Ile czasu możesz się uczyć?</h1>
            <div className="stack-2">
              <span className="label">Dni powszednie, minut dziennie</span>
              <Segmented label="Dni powszednie" options={OPTS} value={weekday} onChange={(v) => updateStan((st) => ({ ...st, dayMinutes: st.dayMinutes.map((m, i) => (i >= 1 && i <= 5 ? v : m)) }))} />
            </div>
            <div className="stack-2">
              <span className="label">Sobota i niedziela, minut dziennie</span>
              <Segmented label="Weekend" options={OPTS} value={weekend} onChange={(v) => updateStan((st) => ({ ...st, dayMinutes: st.dayMinutes.map((m, i) => (i === 0 || i === 6 ? v : m)) }))} />
            </div>
            <p>{weekHours(s.dayMinutes)}</p>
            <div className="stack-2">
              <span className="label">Korepetycje (jeśli chodzisz)</span>
              <div className="card flush">
                <div className="li static" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                  <LessonsEditor stan={s} set={updateStan} />
                </div>
              </div>
            </div>
            <div className="card flush">
              <label className="switch-row li static">
                <span className="grow">
                  <span style={{ fontWeight: 600 }}>Przypominaj o nauce</span>
                  <br />
                  <span className="small muted">Jeśli o tej godzinie nic jeszcze nie zrobisz.</span>
                </span>
                <Switch
                  checked={s.reminder.enabled}
                  onChange={(v) => {
                    updateStan((st) => ({ ...st, reminder: { ...st.reminder, enabled: v } }));
                    if (v && notificationsSupported()) void askNotifications();
                  }}
                  label="Przypominaj o nauce"
                />
              </label>
              <div className="li static">
                <span className="grow" style={{ fontWeight: 600 }}>
                  Godzina
                </span>
                <TimeSelect id="onb-time" label="Godzina przypomnienia" value={s.reminder.time} disabled={!s.reminder.enabled} onChange={(v) => updateStan((st) => ({ ...st, reminder: { ...st.reminder, time: v } }))} />
              </div>
            </div>
          </>
        ) : (
          <>
            <h1>Jaki wynik chcesz mieć i od czego zaczynamy?</h1>
            <p className="muted">Cel mówi planowi, na których działach się skupić. Diagnoza (około 30 minut na przedmiot, prawdziwe zadania CKE) ustawi plan i prognozę. Przedmioty możesz robić w różne dni.</p>
            <div className="stack">
              {enabled.map((x) => {
                const sel = d.diagnosis[x.id];
                const opts = TARGET_OPTIONS[x.id] ?? [30, 50, 70, 90];
                return (
                  <div className="card onb-subj" key={x.id}>
                    <div className="stack-2 grow">
                      <SubjectTag id={x.id} long />
                      <Segmented
                        label={`Cel: ${x.name}`}
                        options={[0, ...opts]}
                        value={s.targets?.[x.id] ?? 0}
                        onChange={(v) => updateStan((st) => ({ ...st, targets: { ...(st.targets ?? {}), [x.id]: v === 0 ? undefined : v } }))}
                        render={(v) => (v === 0 ? 'bez celu' : `${v}%`)}
                      />
                      <span className="small muted">{sel.enough ? `Diagnoza: ${Math.max(DIAGNOSIS_MINUTES, sel.minutes)} min, ${zadan(sel.taskIds.length)}` : d.packsLoading ? 'Ładowanie zadań…' : 'Za mało zadań do diagnozy'}</span>
                    </div>
                    <button type="button" className="btn btn-secondary" disabled={!sel.enough} onClick={() => finish(`#diagnoza-${x.id}`)}>
                      Zacznij
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
      <div className="onb-foot">
        {step > 1 ? (
          <button type="button" className="btn btn-secondary" onClick={() => setStep(step - 1)}>
            Wstecz
          </button>
        ) : null}
        {step === 1 ? (
          <button type="button" className="btn btn-primary" onClick={() => setStep(2)} disabled={!enabled.length}>
            Dalej
          </button>
        ) : step === 2 ? (
          <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>
            Dalej
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-quiet" onClick={() => finish('#start')}>
              Zrobię później
            </button>
            {firstDiag ? (
              <button type="button" className="btn btn-primary" onClick={() => finish(`#diagnoza-${firstDiag}`)}>
                Zacznij od {firstName}
              </button>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

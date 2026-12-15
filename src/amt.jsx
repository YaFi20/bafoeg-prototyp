import { useState } from 'react'
import { ArrowRight, ChevronLeft, CircleCheck, FileText, TriangleAlert } from 'lucide-react'
import { useStore } from './store.jsx'
import { Callout, DocChip, Field, StatusChip } from './ui.jsx'
import { NACHWEISE, STATUS, fmtDate, fmtEuro, requiredDocs, suggestAblehnung, suggestBetrag } from './data.js'

// Beispielfälle, damit die Fallübersicht nicht leer wirkt (nicht anklickbar)
const DEMO_CASES = [
  { nr: 'BA-211', name: 'S. Hoffmann', art: 'Erstantrag', eingang: '2026-11-24', status: STATUS.IN_PRUEFUNG },
  { nr: 'BA-187', name: 'K. Yilmaz', art: 'Folgeantrag', eingang: '2026-11-12', status: STATUS.NACHFORDERUNG },
  { nr: 'BA-164', name: 'T. Novak', art: 'Erstantrag', eingang: '2026-10-30', status: STATUS.ENTSCHEIDUNGSBEREIT },
]

export function Cases() {
  const { s, go } = useStore()
  const app = s.app && s.app.phase !== 'entwurf' ? s.app : null
  const all = [...DEMO_CASES.map((c) => c.status), ...(app ? [app.status] : [])]
  const count = (st) => all.filter((x) => x === st).length
  const open = all.filter((x) => ![STATUS.BEWILLIGT, STATUS.ABGELEHNT, STATUS.ZURUECKGEZOGEN].includes(x)).length
  return (
    <div className="stack">
      <div className="page-head">
        <h1>Fallübersicht</h1>
        <p>Zugewiesene Anträge der Sachbearbeitung. Kleiner Ausblick auf die Amtsseite.</p>
      </div>
      <div className="grid3">
        <div className="card kpi"><b>{open}</b><span>Offene Fälle</span></div>
        <div className="card kpi"><b>{count(STATUS.NACHFORDERUNG)}</b><span>Nachforderung offen</span></div>
        <div className="card kpi"><b>{count(STATUS.ENTSCHEIDUNGSBEREIT)}</b><span>Entscheidungsbereit</span></div>
      </div>
      <div className="card tbl-scroll">
        <table className="tbl">
          <thead><tr><th>Antrag</th><th>Antragsteller:in</th><th>Art</th><th>Eingang</th><th>Status</th><th /></tr></thead>
          <tbody>
            {app && (
              <tr className="click" onClick={() => go('review')}>
                <td><strong>{app.nummer}</strong></td>
                <td>{s.form.vorname} {s.form.nachname} <span className="chip info" style={{ marginLeft: 6 }}>Dein Fall</span></td>
                <td>{s.form.antragsart}</td>
                <td>{fmtDate(app.submittedAt)}</td>
                <td><StatusChip status={app.status} /></td>
                <td><button className="btn secondary small">Öffnen <ArrowRight size={14} /></button></td>
              </tr>
            )}
            {DEMO_CASES.map((c) => (
              <tr key={c.nr} className="dim" title="Beispielfall – nur zur Ansicht">
                <td>{c.nr}</td><td>{c.name}</td><td>{c.art}</td><td>{fmtDate(c.eingang)}</td>
                <td><StatusChip status={c.status} /></td><td />
              </tr>
            ))}
          </tbody>
        </table>
        {!app && <p className="hint" style={{ marginTop: 12 }}>Noch kein eigener Antrag eingereicht. Wechsle oben auf „Studierende:r“, stelle einen Antrag und komm zurück.</p>}
      </div>
    </div>
  )
}

export function Review() {
  const { s, go, amtCheckComplete, amtSendNachforderung, amtAcceptNachweis, amtGrantVorausleistung, amtFinishPruefung, amtBescheid } = useStore()
  const app = s.app
  const f = s.form
  const [showNF, setShowNF] = useState(false)
  const [grund, setGrund] = useState('')
  const [tried, setTried] = useState(false)
  const [ergebnis, setErgebnis] = useState('Bewilligung')
  const [betrag, setBetrag] = useState(suggestBetrag(f))
  const [ablehnGrund, setAblehnGrund] = useState('Das anrechenbare Vermögen übersteigt den Freibetrag.')

  if (!app || app.phase === 'entwurf') {
    return (
      <div className="card">
        <p>Es liegt noch kein eingereichter Antrag vor.</p>
        <div className="actions" style={{ justifyContent: 'flex-start' }}><button className="btn primary" onClick={() => go('cases')}>Zur Fallübersicht</button></div>
      </div>
    )
  }

  const req = requiredDocs(f)
  const missing = req.filter((k) => s.docs[k].status === 'Fehlend')
  const nf = app.nachforderung
  const nfInput = (
    <div className="stack">
      <Field label="Nachforderungsgrund" required error={tried && !grund.trim() && 'Bitte geben Sie einen Grund für die Nachforderung an.'}>
        <textarea className={`input${tried && !grund.trim() ? ' err' : ''}`} rows={3} placeholder="z. B. Einkommenserklärung des Vaters zur Prüfung der Förderhöhe erforderlich." value={grund} onChange={(e) => setGrund(e.target.value)} />
      </Field>
      <Callout tone="info" title="Hinweis">Der Antrag wartet nach dem Versand auf eine Antwort der antragstellenden Person.</Callout>
      <div className="actions" style={{ marginTop: 0 }}>
        <button className="btn secondary" onClick={() => setShowNF(false)}>Abbrechen</button>
        <button className="btn primary" onClick={() => { setTried(true); if (grund.trim()) { amtSendNachforderung(grund.trim()); setShowNF(false); setGrund(''); setTried(false) } }}>Nachforderung senden</button>
      </div>
    </div>
  )

  return (
    <div className="stack">
      <div className="page-head">
        <button className="crumb" onClick={() => go('cases')}><ChevronLeft size={16} /> Zur Fallübersicht</button>
        <div className="row between wrap"><h1>Antrag prüfen</h1><StatusChip status={app.status} /></div>
        <p>Fall {app.nummer} ({f.antragsart}) – Vollständigkeit prüfen und entscheiden</p>
      </div>

      <div className="grid2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2 className="card-title">Antragsdaten</h2>
          <dl className="kv" style={{ margin: 0 }}>
            <dt>Antrag</dt><dd>{app.nummer} ({f.antragsart})</dd>
            <dt>Antragsteller:in</dt><dd>{f.vorname} {f.nachname}</dd>
            <dt>Hochschule</dt><dd>{f.hochschule}</dd>
            <dt>Studiengang</dt><dd>{f.studiengang}, {f.fachsemester}. Sem.</dd>
            <dt>Eingang</dt><dd>{fmtDate(app.submittedAt)}</dd>
            <dt>Status</dt><dd><StatusChip status={app.status} /></dd>
          </dl>
        </div>
        <div className="card">
          <h2 className="card-title">Dokumentenprüfung</h2>
          {req.map((k) => (
            <div className="doc-row" key={k} style={{ padding: '9px 0' }}>
              {s.docs[k].status === 'Fehlend' ? <TriangleAlert size={18} color="#9a5b00" /> : <CircleCheck size={18} color="#1b6b3a" />}
              <div className="grow">{NACHWEISE[k].label}</div>
              <DocChip status={s.docs[k].status} />
            </div>
          ))}
        </div>
      </div>

      {/* ---- Aktionsbereich je nach Phase ---- */}
      <div className="card">
        {app.phase === 'eingereicht' && !showNF && (
          <>
            <h2 className="card-title">Vollständigkeitsprüfung</h2>
            <p className="muted">Der Antrag ist eingegangen. Prüfe, ob alle Nachweise vorliegen.</p>
            <div className="actions" style={{ justifyContent: 'flex-start' }}>
              <button className="btn primary" onClick={() => (missing.length ? setShowNF(true) : amtCheckComplete())}>Vollständigkeit prüfen</button>
            </div>
          </>
        )}
        {app.phase === 'eingereicht' && showNF && (
          <>
            <h2 className="card-title">Nachforderung erstellen</h2>
            <Callout tone="warn" title="Unterlagen fehlen">{missing.map((k) => NACHWEISE[k].label).join(', ')}</Callout>
            <div style={{ marginTop: 14 }}>{nfInput}</div>
          </>
        )}

        {app.phase === 'nachforderung' && nf && (
          <>
            <h2 className="card-title">Nachforderung versendet</h2>
            <p className="muted">Wartet auf Antwort. Frist: <strong>{fmtDate(nf.frist)}</strong></p>
            <p className="small muted" style={{ marginTop: 6 }}>Grund: {nf.grund}</p>
            <div style={{ marginTop: 14 }}><Callout tone="info">Wechsle oben auf „Studierende:r“, um die Nachforderung zu beantworten.</Callout></div>
          </>
        )}

        {app.phase === 'erneute_pruefung' && nf && !showNF && (
          <>
            <h2 className="card-title">Erneute Prüfung</h2>
            {nf.antwort.typ === 'upload' ? (
              <>
                <Callout tone="ok" title="Nachweis eingegangen">Datei: {nf.antwort.file}</Callout>
                <div className="actions" style={{ justifyContent: 'flex-start' }}>
                  <button className="btn primary" onClick={amtAcceptNachweis}>Nachweis akzeptieren</button>
                </div>
              </>
            ) : (
              <>
                <Callout tone="warn" title="Elternteil wirkt laut Antragsteller:in nicht mit">{nf.antwort.text}</Callout>
                <div className="actions" style={{ justifyContent: 'flex-start' }}>
                  <button className="btn primary" onClick={amtGrantVorausleistung}>Vorausleistung prüfen</button>
                  <button className="btn secondary" onClick={() => setShowNF(true)}>Erneut nachfordern</button>
                </div>
              </>
            )}
          </>
        )}
        {app.phase === 'erneute_pruefung' && showNF && (
          <>
            <h2 className="card-title">Erneut nachfordern</h2>
            {nfInput}
          </>
        )}

        {app.phase === 'fachlich' && (
          <>
            <h2 className="card-title">Fachliche Prüfung</h2>
            <dl className="kv" style={{ margin: 0 }}>
              <dt>Vermögen</dt><dd>{fmtEuro(f.vermoegen)} {suggestAblehnung(f) && <span className="chip warn">über Freibetrag (Beispiel: 15.000 €)</span>}</dd>
              <dt>Eigenes Einkommen</dt><dd>{fmtEuro(f.einkommen)} / Monat</dd>
              <dt>Wohnen</dt><dd>{f.wohnform}</dd>
              <dt>Richtwert Förderbetrag</dt><dd>{fmtEuro(suggestBetrag(f))} <span className="muted small">(simuliert)</span></dd>
            </dl>
            {app.vorausleistung && <div style={{ marginTop: 12 }}><Callout tone="info">Vorausleistung vorgemerkt, da ein Elternteil nicht mitwirkt.</Callout></div>}
            <div className="actions" style={{ justifyContent: 'flex-start' }}><button className="btn primary" onClick={amtFinishPruefung}>Prüfung abschließen</button></div>
          </>
        )}

        {app.phase === 'entscheidung' && (
          <>
            <h2 className="card-title">Bescheid erstellen und freigeben</h2>
            <div className="stack">
              {['Bewilligung', 'Ablehnung'].map((o) => (
                <label key={o} className={`radio-card${ergebnis === o ? ' on' : ''}`}>
                  <input type="radio" checked={ergebnis === o} onChange={() => setErgebnis(o)} />
                  <strong>{o}</strong>
                </label>
              ))}
              {ergebnis === 'Bewilligung' ? (
                <Field label="Monatlicher Förderbetrag (€)" required><input className="input" type="number" min="0" value={betrag} onChange={(e) => setBetrag(e.target.value)} /></Field>
              ) : (
                <Field label="Begründung" required>
                  <select className="input" value={ablehnGrund} onChange={(e) => setAblehnGrund(e.target.value)}>
                    <option>Das anrechenbare Vermögen übersteigt den Freibetrag.</option>
                    <option>Das Einkommen der Eltern übersteigt den Freibetrag.</option>
                    <option>Die Förderungsvoraussetzungen sind nicht erfüllt.</option>
                  </select>
                </Field>
              )}
            </div>
            <div className="actions"><button className="btn primary" onClick={() => amtBescheid({ ergebnis, betrag, grund: ablehnGrund })}>Bescheid freigeben</button></div>
          </>
        )}

        {app.phase === 'bescheid' && (
          <>
            <h2 className="card-title">Entscheidung getroffen</h2>
            <Callout tone={app.status === STATUS.BEWILLIGT ? 'ok' : 'danger'} title={app.status === STATUS.BEWILLIGT ? `Bewilligt: ${fmtEuro(app.bescheid.betrag)} monatlich` : 'Abgelehnt'}>
              {app.status === STATUS.BEWILLIGT ? (app.bescheid.vorausleistung ? 'Als Vorausleistung.' : 'Bescheid wurde der antragstellenden Person bereitgestellt.') : app.bescheid.grund}
            </Callout>
          </>
        )}

        {app.phase === 'zurueckgezogen' && <Callout tone="info" title="Antrag wurde zurückgezogen">Es ist keine Bearbeitung mehr nötig.</Callout>}
      </div>
    </div>
  )
}

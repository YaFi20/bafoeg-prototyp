import { useStore } from './store.jsx'
import { Callout } from './ui.jsx'
import { STATUS } from './data.js'

// Beispieldaten des Teams (simuliert, letzte 90 Tage). Nur zur Ansicht, nicht anklickbar.
// tage = Tage von Eingang bis Bescheid, nf = es gab eine Nachforderung
const ABGESCHLOSSEN = [
  { tage: 19, nf: false, st: STATUS.BEWILLIGT }, { tage: 22, nf: false, st: STATUS.BEWILLIGT },
  { tage: 24, nf: false, st: STATUS.BEWILLIGT }, { tage: 27, nf: true, st: STATUS.BEWILLIGT },
  { tage: 31, nf: true, st: STATUS.BEWILLIGT }, { tage: 18, nf: false, st: STATUS.BEWILLIGT },
  { tage: 26, nf: false, st: STATUS.BEWILLIGT }, { tage: 35, nf: true, st: STATUS.BEWILLIGT },
  { tage: 29, nf: true, st: STATUS.BEWILLIGT }, { tage: 21, nf: false, st: STATUS.BEWILLIGT },
  { tage: 23, nf: false, st: STATUS.BEWILLIGT }, { tage: 40, nf: true, st: STATUS.BEWILLIGT },
  { tage: 28, nf: false, st: STATUS.BEWILLIGT }, { tage: 25, nf: false, st: STATUS.ABGELEHNT },
  { tage: 33, nf: true, st: STATUS.ABGELEHNT }, { tage: 20, nf: false, st: STATUS.ABGELEHNT },
  { tage: 30, nf: true, st: STATUS.ABGELEHNT }, { tage: 26, nf: false, st: STATUS.ZURUECKGEZOGEN },
]
const OFFEN = {
  [STATUS.EINGEREICHT]: 4,
  [STATUS.IN_PRUEFUNG]: 6,
  [STATUS.NACHFORDERUNG]: 5,
  [STATUS.ENTSCHEIDUNGSBEREIT]: 3,
}
const ZIEL = { tage: 28, nf: 30, offen: 20 } // Beispielwerte

const ORDER = [
  STATUS.EINGEREICHT, STATUS.IN_PRUEFUNG, STATUS.NACHFORDERUNG, STATUS.ENTSCHEIDUNGSBEREIT,
  STATUS.BEWILLIGT, STATUS.ABGELEHNT, STATUS.ZURUECKGEZOGEN,
]
const TONE = {
  [STATUS.NACHFORDERUNG]: 'warn', [STATUS.BEWILLIGT]: 'ok', [STATUS.ABGELEHNT]: 'danger',
}

function Kpi({ title, value, unit, ziel, ok, frage }) {
  return (
    <div className="card kpi">
      <span>{title}</span>
      <b>{value}<small>{unit}</small></b>
      <span className={`chip ${ok ? 'ok' : 'warn'}`}>{ok ? 'im Ziel' : 'über Ziel'} · {ziel}</span>
      <span className="small" style={{ marginTop: 8 }}>{frage}</span>
    </div>
  )
}

export function Dashboard() {
  const { s } = useStore()
  const own = s.app && s.app.phase !== 'entwurf' ? s.app : null

  const counts = Object.fromEntries(ORDER.map((st) => [st, 0]))
  Object.entries(OFFEN).forEach(([st, n]) => { counts[st] += n })
  ABGESCHLOSSEN.forEach((a) => { counts[a.st] += 1 })
  if (own && counts[own.status] !== undefined) counts[own.status] += 1

  const gesamt = ORDER.reduce((sum, st) => sum + counts[st], 0)
  const mitNf = ABGESCHLOSSEN.filter((a) => a.nf).length + counts[STATUS.NACHFORDERUNG] + (own?.nachforderung && own.status !== STATUS.NACHFORDERUNG ? 1 : 0)
  const nfQuote = Math.round((mitNf / gesamt) * 100)
  const tage = Math.round(ABGESCHLOSSEN.reduce((sum, a) => sum + a.tage, 0) / ABGESCHLOSSEN.length)
  const offen = [STATUS.EINGEREICHT, STATUS.IN_PRUEFUNG, STATUS.NACHFORDERUNG, STATUS.ENTSCHEIDUNGSBEREIT]
    .reduce((sum, st) => sum + counts[st], 0)
  const max = Math.max(...ORDER.map((st) => counts[st]))

  return (
    <div className="stack">
      <div className="page-head">
        <h1>Dashboard</h1>
        <p>Für die Teamleitung: Wie schnell, wie sauber und wie voll ist die Bearbeitung? Beispieldaten, simuliert.</p>
      </div>

      <div className="grid3">
        <Kpi title="Ø Durchlaufzeit" value={tage} unit=" Tage" ziel={`Ziel ≤ ${ZIEL.tage}`} ok={tage <= ZIEL.tage}
          frage="Wie lange dauert es von Eingang bis Bescheid?" />
        <Kpi title="Nachforderungsquote" value={nfQuote} unit=" %" ziel={`Ziel ≤ ${ZIEL.nf} %`} ok={nfQuote <= ZIEL.nf}
          frage="Wie oft reichen Antragsteller:innen nicht alles auf Anhieb ein?" />
        <Kpi title="Offene Anträge" value={offen} unit="" ziel={`Ziel ≤ ${ZIEL.offen}`} ok={offen <= ZIEL.offen}
          frage="Wie groß ist der Rückstau in der Bearbeitung?" />
      </div>

      <div className="card">
        <h2 className="card-title">Anträge je Status</h2>
        <div className="dash-bars">
          {ORDER.map((st) => (
            <div className="dash-row" key={st}>
              <span className="dash-label">{st}</span>
              <div className="dash-track"><div className={`dash-fill ${TONE[st] || 'info'}`} style={{ width: `${(counts[st] / max) * 100}%` }} /></div>
              <b className="dash-num">{counts[st]}</b>
            </div>
          ))}
        </div>
        {own && <p className="hint" style={{ marginTop: 12 }}>Dein eigener Fall ({own.nummer}) ist in den Zahlen enthalten.</p>}
      </div>

      <div className="card tbl-scroll">
        <h2 className="card-title">KPI-Steckbrief</h2>
        <table className="tbl">
          <thead><tr><th>KPI</th><th>Wer schaut darauf?</th><th>Entscheidung dahinter</th><th>Datenbasis im Domänenmodell</th></tr></thead>
          <tbody>
            <tr><td><strong>Ø Durchlaufzeit</strong></td><td>Teamleitung</td><td>Personal umverteilen, wenn die Zeit steigt</td><td>Antrag.eingereichtAm, Bescheid.erstelltAm</td></tr>
            <tr><td><strong>Nachforderungsquote</strong></td><td>Teamleitung, Prozessverantwortliche</td><td>Formular und Hinweise verbessern, damit weniger fehlt</td><td>Nachforderung je Antrag</td></tr>
            <tr><td><strong>Offene Anträge</strong></td><td>Teamleitung, Sachbearbeitung</td><td>Prioritäten setzen, Fristen im Blick behalten</td><td>Antrag.status</td></tr>
          </tbody>
        </table>
      </div>

      <Callout tone="info" title="Hinweis">Alle Zahlen sind Beispieldaten und keine echten Behördendaten. Die Zielwerte sind nur Beispiele.</Callout>
    </div>
  )
}

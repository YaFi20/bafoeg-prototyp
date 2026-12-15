import { useState } from 'react'
import { ArrowRight, Check, ChevronLeft, FileText, Sparkles } from 'lucide-react'
import { useStore } from './store.jsx'
import { Callout, Field } from './ui.jsx'
import { NACHWEISE, fmtEuro } from './data.js'

const LABELS = ['Staatsangehörigkeit', 'Alter', 'Wohnen', 'Geld', 'Eltern']
const round10 = (n) => Math.round(n / 10) * 10

// Grobe, simulierte Einschätzung – keine echte BAföG-Berechnung
export function estimate(a) {
  const wohn = a.wohnen === 'Eigene Wohnung' ? 380 : 59
  const eigen = Math.max(0, Number(a.einkommen || 0) - 603)
  const basis = Math.max(0, 475 + wohn - eigen)
  const faktor = { niedrig: 1, mittel: 0.6, hoch: 0.15, unbekannt: 0.6 }[a.eltern] ?? 0.6
  const mid = basis * faktor
  const range = { low: round10(mid * 0.85), high: Math.min(round10(mid * 1.15), 475 + wohn) }

  if (Number(a.alter) > 45) {
    return { key: 'unwahrscheinlich', tone: 'danger', title: 'Voraussichtlich kein Anspruch', text: 'Die Altersgrenze (meist 45 Jahre bei Studienbeginn) ist vermutlich überschritten.' }
  }
  if (Number(a.vermoegen) > 15000) {
    return { key: 'unwahrscheinlich', tone: 'danger', title: 'Voraussichtlich kein Anspruch', text: 'Dein Vermögen liegt über dem Freibetrag (Beispielwert im Prototyp: 15.000 €).' }
  }
  if (a.staat === 'Andere') {
    return { key: 'unklar', tone: 'info', title: 'Das muss das Amt im Einzelfall prüfen', text: 'Bei anderer Staatsangehörigkeit hängt der Anspruch vom Aufenthaltsstatus ab.' }
  }
  if (a.eltern === 'hoch') {
    return { key: 'gering', tone: 'warn', title: 'Nur ein geringer Anspruch möglich', text: 'Das Einkommen deiner Eltern ist vermutlich hoch. Die genaue Anrechnung berechnet das Amt.', range }
  }
  if (a.eltern === 'niedrig') {
    return { key: 'gut', tone: 'ok', title: 'Gute Chancen auf BAföG', text: 'Nach deinen Angaben spricht vieles für einen Anspruch.', range }
  }
  return { key: 'moeglich', tone: 'info', title: 'BAföG ist wahrscheinlich möglich', text: a.eltern === 'unbekannt' ? 'Das Einkommen deiner Eltern ist entscheidend. Es wird im Antrag über die Einkommenserklärungen geklärt.' : 'Ein Teil des Elterneinkommens wird angerechnet.', range }
}

function Choice({ checked, onChange, title, hint }) {
  return (
    <label className={`radio-card${checked ? ' on' : ''}`}>
      <input type="radio" checked={checked} onChange={onChange} />
      <div>
        <strong>{title}</strong>
        {hint && <div className="hint">{hint}</div>}
      </div>
    </label>
  )
}

export function Checker() {
  const { s, go, setCheck, setCheckStep, applyCheck } = useStore()
  const { step, a } = s.check
  const [tried, setTried] = useState(false)

  const err = {
    2: !(Number(a.alter) >= 16 && Number(a.alter) <= 99) && 'Bitte gib ein Alter zwischen 16 und 99 an.',
    4: (a.vermoegen === '' || Number(a.vermoegen) < 0) && 'Bitte gib dein Vermögen an (0, falls keins).',
    5: !a.eltern && 'Bitte wähle eine Option.',
  }[step]

  const next = () => {
    if (err) return setTried(true)
    setTried(false)
    setCheckStep(step + 1)
  }
  const prev = () => { setTried(false); setCheckStep(step - 1) }
  const result = step === 6 ? estimate(a) : null

  const docs = ['studienbescheinigung', ...(a.wohnen === 'Eigene Wohnung' ? ['mietvertrag'] : []), 'einkommen_mutter', 'einkommen_vater']

  return (
    <div className="login-wrap">
      <div className="card stack" style={{ width: '100%', maxWidth: 580 }}>
        <div>
          <span className="chip info"><Sparkles size={13} /> Förderchecker</span>
          <h1 style={{ marginTop: 8 }}>{step < 6 ? 'Lohnt sich ein BAföG-Antrag?' : 'Deine Einschätzung'}</h1>
          <p className="muted" style={{ marginTop: 4 }}>
            {step < 6 ? 'Fünf kurze Fragen, ohne Anmeldung. Danach weißt du grob, was dich erwartet.' : 'Unverbindlich und simuliert. Verbindlich entscheidet das Amt nach deinem Antrag.'}
          </p>
        </div>

        {step < 6 && (
          <div className="stepper" style={{ marginBottom: 0 }}>
            {LABELS.map((t, i) => (
              <div key={t} className={`s ${i + 1 < step ? 'done' : i + 1 === step ? 'cur' : ''}`}>
                <div className="dot">{i + 1 < step ? <Check size={15} /> : i + 1}</div>
                <span className="lbl">{t}</span>
              </div>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="stack">
            <h2>Welche Staatsangehörigkeit hast du?</h2>
            {[['Deutsch', 'Deutsch'], ['EU-Staat', 'Staat der EU'], ['Andere', 'Andere Staatsangehörigkeit']].map(([v, t]) => (
              <Choice key={v} title={t} checked={a.staat === v} onChange={() => setCheck({ staat: v })} />
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="stack">
            <h2>Wie alt bist du?</h2>
            <Field label="Alter in Jahren" required error={tried && err}>
              <input className={`input${tried && err ? ' err' : ''}`} type="number" min="16" max="99" value={a.alter} onChange={(e) => setCheck({ alter: e.target.value })} />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div className="stack">
            <h2>Wie wohnst du während des Studiums?</h2>
            <Choice title="In einer eigenen Wohnung" hint="Auch WG oder Wohnheim" checked={a.wohnen === 'Eigene Wohnung'} onChange={() => setCheck({ wohnen: 'Eigene Wohnung' })} />
            <Choice title="Bei meinen Eltern" checked={a.wohnen === 'Bei den Eltern'} onChange={() => setCheck({ wohnen: 'Bei den Eltern' })} />
          </div>
        )}

        {step === 4 && (
          <div className="stack">
            <h2>Wie viel eigenes Geld hast du?</h2>
            <div className="form-grid">
              <Field label="Vermögen (€)" required error={tried && err} hint="Ersparnisse, Wertpapiere – 0, falls keins">
                <input className={`input${tried && err ? ' err' : ''}`} type="number" min="0" value={a.vermoegen} onChange={(e) => setCheck({ vermoegen: e.target.value })} />
              </Field>
              <Field label="Eigenes Einkommen pro Monat (€)" optional hint="z. B. Minijob">
                <input className="input" type="number" min="0" value={a.einkommen} onChange={(e) => setCheck({ einkommen: e.target.value })} />
              </Field>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="stack">
            <h2>Wie hoch ist das Jahreseinkommen deiner Eltern ungefähr?</h2>
            {[['niedrig', 'Bis 30.000 € brutto'], ['mittel', '30.000 bis 60.000 € brutto'], ['hoch', 'Über 60.000 € brutto'], ['unbekannt', 'Weiß ich nicht']].map(([v, t]) => (
              <Choice key={v} title={t} checked={a.eltern === v} onChange={() => setCheck({ eltern: v })} />
            ))}
            {tried && err && <p className="err-msg">{err}</p>}
          </div>
        )}

        {step === 6 && (
          <div className="stack">
            <Callout tone={result.tone} title={result.title}>{result.text}</Callout>
            {result.range && (
              <div className="center">
                <div className="muted small">Grobe Schätzung pro Monat</div>
                <div className="amount" style={{ color: 'var(--primary)' }}>{fmtEuro(result.range.low)} bis {fmtEuro(result.range.high)}</div>
              </div>
            )}
            <div>
              <h3 style={{ marginBottom: 6 }}>Diese Unterlagen solltest du bereithalten</h3>
              {docs.map((k) => (
                <div className="doc-row" key={k} style={{ padding: '8px 0' }}>
                  <FileText size={18} className="muted" />
                  <div className="grow">{NACHWEISE[k].label}</div>
                </div>
              ))}
            </div>
            <p className="hint">Einen Antrag kannst du auch bei geringer Chance stellen. Das Amt entscheidet verbindlich.</p>
          </div>
        )}

        <div className="actions between" style={{ marginTop: 4 }}>
          {step === 1 ? (
            <button className="btn ghost" onClick={() => go('login')}><ChevronLeft size={16} /> Zur Anmeldung</button>
          ) : (
            <button className="btn secondary" onClick={prev}>Zurück</button>
          )}
          {step < 6 ? (
            <button className="btn primary" onClick={next}>{step === 5 ? 'Ergebnis anzeigen' : 'Weiter'} <ArrowRight size={18} /></button>
          ) : (
            <button className="btn primary" onClick={applyCheck}>Weiter zur Registrierung <ArrowRight size={18} /></button>
          )}
        </div>
      </div>
    </div>
  )
}

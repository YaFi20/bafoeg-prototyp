import { useEffect, useState } from 'react'
import {
  ArrowRight, Check, ChevronLeft, ClipboardList, Download, FileText, Paperclip, Upload, Users, Wand2,
} from 'lucide-react'
import { useStore } from './store.jsx'
import { Callout, DocChip, Field, StatusChip, Timeline } from './ui.jsx'
import { EinfachBescheid } from './einfach.jsx'
import {
  HOCHSCHULEN, NACHWEISE, STATUS, fmtDate, fmtEuro, requiredDocs,
} from './data.js'

/* =============== Anmeldung (simuliert) =============== */
export function Login() {
  const { s, register, go } = useStore()
  const [f, setF] = useState({ vorname: s.form.vorname, nachname: s.form.nachname, email: s.form.email, pw: '' })
  const [show, setShow] = useState(false)
  const err = {
    vorname: !f.vorname.trim() && 'Bitte gib deinen Vornamen an.',
    nachname: !f.nachname.trim() && 'Bitte gib deinen Nachnamen an.',
    email: !/^\S+@\S+\.\S+$/.test(f.email) && 'Bitte gib eine gültige E-Mail-Adresse an.',
  }
  const submit = (e) => {
    e.preventDefault()
    setShow(true)
    if (Object.values(err).some(Boolean)) return
    register(f)
  }
  return (
    <div className="login-wrap">
      <div className="login-col">
      <div className="card checker-teaser">
        <div>
          <strong>Neu hier? Förderchecker</strong>
          <div className="muted small">Fünf Fragen, keine Anmeldung nötig. Du siehst vorab, ob und wie viel BAföG möglich ist.</div>
        </div>
        <button type="button" className="btn primary" onClick={() => go('check')}>Check starten <ArrowRight size={16} /></button>
      </div>
      <form className="card login-card stack" onSubmit={submit} noValidate>
        <div>
          <h1>Willkommen im BAföG-Portal</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Konto anlegen und deinen BAföG-Antrag online stellen. Im Prototyp reicht eine beliebige Eingabe.
          </p>
        </div>
        <div className="form-grid">
          <Field label="Vorname" required error={show && err.vorname}>
            <input className={`input${show && err.vorname ? ' err' : ''}`} value={f.vorname} onChange={(e) => setF({ ...f, vorname: e.target.value })} />
          </Field>
          <Field label="Nachname" required error={show && err.nachname}>
            <input className={`input${show && err.nachname ? ' err' : ''}`} value={f.nachname} onChange={(e) => setF({ ...f, nachname: e.target.value })} />
          </Field>
          <Field label="E-Mail" required full error={show && err.email}>
            <input className={`input${show && err.email ? ' err' : ''}`} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          </Field>
          <Field label="Passwort" optional full hint="Wird im Prototyp nicht geprüft.">
            <input className="input" type="password" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} />
          </Field>
        </div>
        <button className="btn primary" style={{ width: '100%' }}>
          Weiter zum Portal <ArrowRight size={18} />
        </button>
      </form>
      </div>
    </div>
  )
}

/* =============== Übersicht =============== */
const nextAction = (app) => {
  switch (app.phase) {
    case 'entwurf':
      return { tone: 'info', title: 'Dein Antrag ist noch ein Entwurf', text: 'Du kannst jederzeit weitermachen, wo du aufgehört hast.', cta: 'Antrag fortsetzen', page: 'wizard' }
    case 'eingereicht':
      return { tone: 'info', title: 'Das Amt prüft die Vollständigkeit', text: 'Du musst gerade nichts tun. Wir melden uns, falls etwas fehlt.' }
    case 'nachforderung':
      return { tone: 'warn', title: 'Es fehlt ein Nachweis', text: 'Bitte reiche die Unterlage bis zur Frist nach.', cta: 'Unterlage nachreichen', page: 'nachforderung' }
    case 'erneute_pruefung':
      return { tone: 'info', title: 'Erneute Prüfung läuft', text: 'Das Amt prüft deine Antwort. Danach geht es in die fachliche Prüfung.' }
    case 'fachlich':
    case 'entscheidung':
      return { tone: 'info', title: 'Fachliche Prüfung läuft', text: 'Dein Antrag ist vollständig. Als Nächstes folgt der Bescheid.' }
    case 'bescheid':
      return { tone: app.status === STATUS.BEWILLIGT ? 'ok' : 'danger', title: 'Dein Bescheid liegt vor', text: app.status === STATUS.BEWILLIGT ? 'Dein Antrag wurde bewilligt.' : 'Dein Antrag wurde abgelehnt.', cta: 'Bescheid ansehen', page: 'bescheid' }
    default:
      return { tone: 'info', title: 'Antrag zurückgezogen', text: 'Du kannst jederzeit einen neuen Antrag stellen.' }
  }
}

export function Overview() {
  const { s, go, startApp, resetApp } = useStore()
  const app = s.app
  const na = app && nextAction(app)
  return (
    <div className="stack">
      <div className="page-head">
        <h1>Hallo {s.form.vorname || 'du'}</h1>
        <p>Hier siehst du alles zu deinem BAföG-Antrag.</p>
      </div>

      {!app && (
        <>
          <div className="card">
            <div className="card-title"><ClipboardList size={20} /><h2>Neuen BAföG-Antrag stellen</h2></div>
            <p className="muted">Der Antrag besteht aus fünf kurzen Schritten. Zwischenstände werden gespeichert.</p>
            <div className="actions" style={{ justifyContent: 'flex-start' }}>
              <button className="btn primary" onClick={startApp}>Antrag starten <ArrowRight size={18} /></button>
            </div>
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 8 }}>Das solltest du bereithalten</h3>
            <ul style={{ margin: 0, paddingLeft: 20 }} className="stack">
              <li>Studienbescheinigung deiner Hochschule</li>
              <li>Mietvertrag, falls du in einer eigenen Wohnung lebst</li>
              <li>Einkommenserklärungen deiner Eltern (Formblatt 3)</li>
            </ul>
            <p className="hint" style={{ marginTop: 10 }}>Fehlt etwas, kannst du den Antrag trotzdem einreichen. Das Amt fordert es dann nach.</p>
          </div>
        </>
      )}

      {app && (
        <div className="card">
          <div className="row between wrap" style={{ marginBottom: 14 }}>
            <div>
              <h2>{app.nummer ? `Antrag ${app.nummer}` : 'Dein Antrag'}</h2>
              <p className="muted small">{s.form.antragsart} · {s.form.semesterbeginn}</p>
            </div>
            <StatusChip status={app.status} />
          </div>
          <Callout tone={na.tone} title={na.title}>{na.text}</Callout>
          <div className="actions" style={{ justifyContent: 'flex-start' }}>
            {na.cta && <button className="btn primary" onClick={() => go(na.page)}>{na.cta} <ArrowRight size={18} /></button>}
            {app.phase !== 'entwurf' && <button className="btn secondary" onClick={() => go('status')}>Zum Antragsstatus</button>}
            {app.phase === 'zurueckgezogen' && <button className="btn secondary" onClick={resetApp}>Neuen Antrag stellen</button>}
          </div>
        </div>
      )}
    </div>
  )
}

/* =============== Antrag in 5 Schritten =============== */
const STEPS = ['Persönliche Angaben', 'Ausbildungsdaten', 'Finanzielle Angaben', 'Unterlagen', 'Prüfen & Einreichen']

function validate(step, f) {
  const e = {}
  const req = (k, msg) => { if (!String(f[k] ?? '').trim()) e[k] = msg }
  if (step === 1) {
    req('vorname', 'Bitte gib deinen Vornamen an.')
    req('nachname', 'Bitte gib deinen Nachnamen an.')
    if (!f.geburtsdatum) e.geburtsdatum = 'Bitte gib dein Geburtsdatum an.'
    else if (new Date(f.geburtsdatum) > new Date()) e.geburtsdatum = 'Das Geburtsdatum darf nicht in der Zukunft liegen.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Bitte gib eine gültige E-Mail-Adresse an.'
  }
  if (step === 2) {
    req('hochschule', 'Bitte wähle deine Hochschule.')
    req('studiengang', 'Bitte gib deinen Studiengang an.')
    const fs = Number(f.fachsemester)
    if (!f.fachsemester || !(fs >= 1 && fs <= 20)) e.fachsemester = 'Bitte gib ein Fachsemester zwischen 1 und 20 an.'
  }
  if (step === 3) {
    if (f.wohnform === 'Eigene Wohnung' && !(Number(f.miete) > 0)) e.miete = 'Bitte gib deine monatliche Miete an.'
    if (f.vermoegen === '' || Number(f.vermoegen) < 0) e.vermoegen = 'Bitte gib dein Vermögen an (0, falls keins).'
    if (!f.mutter && !f.vater) e.eltern = 'Bitte gib mindestens einen Elternteil an.'
    if (f.mutter && !f.muttername.trim()) e.muttername = 'Bitte gib den Namen deiner Mutter an.'
    if (f.vater && !f.vatername.trim()) e.vatername = 'Bitte gib den Namen deines Vaters an.'
  }
  if (step === 5 && !f.richtigkeit) e.richtigkeit = 'Bitte bestätige die Richtigkeit deiner Angaben.'
  return e
}

export function Wizard() {
  const { s, updateForm, setStep, go, toast, fillSample, setDoc, submit } = useStore()
  const [show, setShow] = useState(false)
  const step = s.wizardStep
  const f = s.form
  const errors = validate(step, f)
  const E = (k) => (show ? errors[k] : undefined)
  const cls = (k) => `input${E(k) ? ' err' : ''}`
  const set = (k) => (e) => updateForm({ [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const next = () => {
    if (Object.keys(errors).length) return setShow(true)
    setShow(false)
    if (step < 5) setStep(step + 1)
    else submit()
  }
  const prev = () => { setShow(false); setStep(step - 1) }
  const saveLater = () => { toast('Entwurf gespeichert'); go('overview') }

  const req = requiredDocs(f)
  const missing = req.filter((k) => s.docs[k].status === 'Fehlend')

  return (
    <div>
      <div className="page-head row between wrap">
        <div>
          <h1>BAföG-Antrag – {f.antragsart}</h1>
          <p>Schritt {step} von 5</p>
        </div>
        <button className="btn secondary small" onClick={fillSample}><Wand2 size={16} /> Beispieldaten einfügen</button>
      </div>

      <div className="stepper">
        {STEPS.map((t, i) => (
          <div key={t} className={`s ${i + 1 < step ? 'done' : i + 1 === step ? 'cur' : ''}`}>
            <div className="dot">{i + 1 < step ? <Check size={15} /> : i + 1}</div>
            <span className="lbl">{t}</span>
          </div>
        ))}
      </div>

      <div className="card">
        {step === 1 && (
          <>
            <h2 className="card-title">Persönliche Angaben</h2>
            <div className="form-grid">
              <Field label="Vorname" required error={E('vorname')}><input className={cls('vorname')} value={f.vorname} onChange={set('vorname')} /></Field>
              <Field label="Nachname" required error={E('nachname')}><input className={cls('nachname')} value={f.nachname} onChange={set('nachname')} /></Field>
              <Field label="Geburtsdatum" required error={E('geburtsdatum')}><input className={cls('geburtsdatum')} type="date" value={f.geburtsdatum} onChange={set('geburtsdatum')} /></Field>
              <Field label="Staatsangehörigkeit" required>
                <select className="input" value={f.staatsangehoerigkeit} onChange={set('staatsangehoerigkeit')}>
                  {['Deutsch', 'EU-Staat', 'Andere'].map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="E-Mail" required error={E('email')}><input className={cls('email')} type="email" value={f.email} onChange={set('email')} /></Field>
              <Field label="Telefon" optional><input className="input" value={f.telefon} onChange={set('telefon')} /></Field>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="card-title">Ausbildungsdaten</h2>
            <div className="form-grid">
              <Field label="Hochschule" required full error={E('hochschule')}>
                <select className={cls('hochschule')} value={f.hochschule} onChange={set('hochschule')}>
                  <option value="">Bitte wählen</option>
                  {HOCHSCHULEN.map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Studiengang" required error={E('studiengang')}><input className={cls('studiengang')} value={f.studiengang} onChange={set('studiengang')} /></Field>
              <Field label="Fachsemester" required error={E('fachsemester')}><input className={cls('fachsemester')} type="number" min="1" max="20" value={f.fachsemester} onChange={set('fachsemester')} /></Field>
              <Field label="Art des Antrags" required>
                <select className="input" value={f.antragsart} onChange={set('antragsart')}>
                  <option>Erstantrag</option><option>Folgeantrag</option>
                </select>
              </Field>
              <Field label="Förderung ab">
                <select className="input" value={f.semesterbeginn} onChange={set('semesterbeginn')}>
                  <option>Wintersemester 2026/27</option><option>Sommersemester 2027</option>
                </select>
              </Field>
            </div>
          </>
        )}

        {step === 3 && (
          <div className="stack">
            <h2 className="card-title">Finanzielle Angaben</h2>
            <div>
              <h3 style={{ marginBottom: 8 }}>Wohnsituation</h3>
              <div className="stack">
                {['Eigene Wohnung', 'Bei den Eltern'].map((o) => (
                  <label key={o} className={`radio-card${f.wohnform === o ? ' on' : ''}`}>
                    <input type="radio" name="wohn" checked={f.wohnform === o} onChange={() => updateForm({ wohnform: o })} />
                    <div><strong>{o}</strong></div>
                  </label>
                ))}
              </div>
            </div>
            <div className="form-grid">
              {f.wohnform === 'Eigene Wohnung' && (
                <Field label="Monatliche Miete (€)" required error={E('miete')}><input className={cls('miete')} type="number" min="0" value={f.miete} onChange={set('miete')} /></Field>
              )}
              <Field label="Eigenes Einkommen pro Monat (€)" optional hint="z. B. Minijob"><input className="input" type="number" min="0" value={f.einkommen} onChange={set('einkommen')} /></Field>
              <Field label="Eigenes Vermögen (€)" required error={E('vermoegen')} hint="Ersparnisse, Wertpapiere – 0, falls keins"><input className={cls('vermoegen')} type="number" min="0" value={f.vermoegen} onChange={set('vermoegen')} /></Field>
            </div>
            <div>
              <h3 style={{ marginBottom: 4 }}>Eltern</h3>
              <p className="hint" style={{ marginBottom: 10 }}>Das Einkommen deiner Eltern wird bei der Berechnung berücksichtigt.</p>
              <div className="form-grid">
                <div className="stack">
                  <label className="check"><input type="checkbox" checked={f.mutter} onChange={set('mutter')} /> <span>Mutter angeben</span></label>
                  {f.mutter && <Field label="Name der Mutter" required error={E('muttername')}><input className={cls('muttername')} value={f.muttername} onChange={set('muttername')} /></Field>}
                </div>
                <div className="stack">
                  <label className="check"><input type="checkbox" checked={f.vater} onChange={set('vater')} /> <span>Vater angeben</span></label>
                  {f.vater && <Field label="Name des Vaters" required error={E('vatername')}><input className={cls('vatername')} value={f.vatername} onChange={set('vatername')} /></Field>}
                </div>
              </div>
              {E('eltern') && <p className="err-msg" style={{ marginTop: 8 }}>{E('eltern')}</p>}
            </div>
          </div>
        )}

        {step === 4 && (
          <>
            <h2 className="card-title">Unterlagen</h2>
            <p className="muted" style={{ marginBottom: 6 }}>Lade die Nachweise als PDF hoch. Im Prototyp wird nur der Dateiname gespeichert.</p>
            {req.map((k) => (
              <DocUploadRow key={k} k={k} doc={s.docs[k]} setDoc={setDoc} />
            ))}
            {missing.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <Callout tone="warn" title={`${missing.length} Unterlage${missing.length > 1 ? 'n fehlen' : ' fehlt'} noch`}>
                  Du kannst trotzdem einreichen. Das Amt fordert fehlende Nachweise dann nach.
                </Callout>
              </div>
            )}
          </>
        )}

        {step === 5 && (
          <div className="stack">
            <h2 className="card-title">Prüfen & Einreichen</h2>
            <Summary title="Persönliche Angaben" onEdit={() => setStep(1)} rows={[
              ['Name', `${f.vorname} ${f.nachname}`], ['Geburtsdatum', fmtDate(f.geburtsdatum)], ['E-Mail', f.email], ['Telefon', f.telefon || '–'],
            ]} />
            <Summary title="Ausbildung" onEdit={() => setStep(2)} rows={[
              ['Hochschule', f.hochschule], ['Studiengang', `${f.studiengang}, ${f.fachsemester}. Fachsemester`], ['Antrag', `${f.antragsart} · ab ${f.semesterbeginn}`],
            ]} />
            <Summary title="Finanzen" onEdit={() => setStep(3)} rows={[
              ['Wohnen', f.wohnform === 'Eigene Wohnung' ? `Eigene Wohnung, ${fmtEuro(f.miete)} Miete` : 'Bei den Eltern'],
              ['Einkommen', fmtEuro(f.einkommen) + ' / Monat'], ['Vermögen', fmtEuro(f.vermoegen)],
              ['Eltern', [f.mutter && f.muttername, f.vater && f.vatername].filter(Boolean).join(', ')],
            ]} />
            <Summary title="Unterlagen" onEdit={() => setStep(4)} rows={req.map((k) => [NACHWEISE[k].label, s.docs[k].file || 'fehlt noch'])} />
            {missing.length > 0 && <Callout tone="warn" title="Unterlagen unvollständig">Das Amt wird die fehlenden Nachweise nachfordern. Das verzögert die Bearbeitung.</Callout>}
            <div>
              <label className="check"><input type="checkbox" checked={f.richtigkeit} onChange={set('richtigkeit')} /> <span>Ich bestätige, dass meine Angaben vollständig und richtig sind.</span></label>
              {E('richtigkeit') && <p className="err-msg" style={{ marginTop: 6 }}>{E('richtigkeit')}</p>}
            </div>
          </div>
        )}

        <div className="actions between">
          <button className="btn ghost" onClick={saveLater}>Speichern und später fortsetzen</button>
          <div className="row">
            {step > 1 && <button className="btn secondary" onClick={prev}>Zurück</button>}
            <button className="btn primary" onClick={next}>{step === 5 ? 'Verbindlich einreichen' : 'Weiter'} <ArrowRight size={18} /></button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Summary({ title, rows, onEdit }) {
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
      <div className="row between" style={{ marginBottom: 8 }}>
        <h3>{title}</h3>
        <button className="btn ghost small" onClick={onEdit}>Ändern</button>
      </div>
      <dl className="kv" style={{ margin: 0 }}>
        {rows.map(([k, v]) => (<div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>))}
      </dl>
    </div>
  )
}

function DocUploadRow({ k, doc, setDoc }) {
  const n = NACHWEISE[k]
  return (
    <div className="doc-row">
      <FileText size={22} className="muted" />
      <div className="grow">
        <strong>{n.label}</strong>
        <div className="hint">{n.hint}</div>
        {doc.file && <div className="file-name"><Paperclip size={14} /> {doc.file}</div>}
      </div>
      <DocChip status={doc.status} />
      {doc.file ? (
        <button className="btn secondary small" onClick={() => setDoc(k, null)}>Entfernen</button>
      ) : (
        <label className="btn secondary small" style={{ cursor: 'pointer' }}>
          <Upload size={15} /> Hochladen
          <input type="file" accept=".pdf,image/*" hidden onChange={(e) => e.target.files[0] && setDoc(k, e.target.files[0].name)} />
        </label>
      )}
    </div>
  )
}

/* =============== Bestätigung =============== */
export function Confirm() {
  const { s, go } = useStore()
  return (
    <div className="card center login-card" style={{ margin: '20px auto' }}>
      <div className="big-check"><Check size={34} /></div>
      <h1>Antrag eingereicht</h1>
      <p className="muted" style={{ margin: '8px 0 18px' }}>Deine Antragsnummer</p>
      <p style={{ fontSize: 28, fontWeight: 800 }}>{s.app.nummer}</p>
      <div style={{ textAlign: 'left', marginTop: 20 }}>
        <Callout tone="info" title="Wie geht es weiter?">
          Das Amt registriert deinen Antrag und prüft die Vollständigkeit. Bei fehlenden Unterlagen bekommst du eine Nachricht mit Frist.
        </Callout>
      </div>
      <div className="actions" style={{ justifyContent: 'center' }}>
        <button className="btn primary" onClick={() => go('status')}>Zum Antragsstatus</button>
        <button className="btn secondary" onClick={() => go('overview')}>Zur Übersicht</button>
      </div>
    </div>
  )
}

/* =============== Mein Antrag (Status) =============== */
export function StatusPage() {
  const { s, go, withdraw } = useStore()
  const app = s.app
  const f = s.form
  if (!app) return <div className="card"><p>Du hast noch keinen Antrag gestellt.</p><div className="actions" style={{ justifyContent: 'flex-start' }}><button className="btn primary" onClick={() => go('overview')}>Zur Übersicht</button></div></div>
  const na = nextAction(app)
  const canWithdraw = ['eingereicht', 'nachforderung', 'erneute_pruefung', 'fachlich', 'entscheidung'].includes(app.phase)
  return (
    <div className="stack">
      <div className="page-head row between wrap">
        <div>
          <h1>Mein Antrag {app.nummer || ''}</h1>
          <p>{f.antragsart} · {f.semesterbeginn}</p>
        </div>
        <StatusChip status={app.status} />
      </div>

      {app.phase !== 'entwurf' && (
        <div className="card">
          <h2 className="card-title">Wo steht mein Antrag?</h2>
          <Timeline app={app} />
        </div>
      )}

      <div className="card">
        <Callout tone={na.tone} title={na.title}>{na.text}</Callout>
        {na.cta && <div className="actions" style={{ justifyContent: 'flex-start' }}><button className="btn primary" onClick={() => go(na.page)}>{na.cta} <ArrowRight size={18} /></button></div>}
        {app.phase === 'nachforderung' && app.nachforderung && (
          <p className="small muted" style={{ marginTop: 10 }}>Frist: <strong>{fmtDate(app.nachforderung.frist)}</strong> · Danach: erneute Vollständigkeitsprüfung durch das Amt</p>
        )}
        {['eingereicht', 'erneute_pruefung', 'fachlich', 'entscheidung'].includes(app.phase) && (
          <p className="small muted" style={{ marginTop: 10 }}>Erfahrungswert für die Bearbeitung: einige Wochen (im Prototyp simuliert).</p>
        )}
      </div>

      <div className="grid2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2 className="card-title">Antragsdaten</h2>
          <dl className="kv" style={{ margin: 0 }}>
            <dt>Name</dt><dd>{f.vorname} {f.nachname}</dd>
            <dt>Hochschule</dt><dd>{f.hochschule || '–'}</dd>
            <dt>Studiengang</dt><dd>{f.studiengang || '–'}</dd>
            <dt>Eingereicht am</dt><dd>{fmtDate(app.submittedAt)}</dd>
          </dl>
        </div>
        <div className="card">
          <h2 className="card-title">Verlauf</h2>
          {app.history.length === 0 ? <p className="muted">Noch keine Einträge.</p> : (
            <ul className="hist">
              {[...app.history].reverse().map((h, i) => (<li key={i}><time>{fmtDate(h.ts)}</time><span>{h.text}</span></li>))}
            </ul>
          )}
        </div>
      </div>

      {canWithdraw && (
        <div><button className="btn danger" onClick={withdraw}>Antrag zurückziehen</button></div>
      )}
    </div>
  )
}

/* =============== Nachforderung beantworten =============== */
export function NachforderungPage() {
  const { s, go, answerNachforderung } = useStore()
  const nf = s.app?.nachforderung
  const open = s.app?.phase === 'nachforderung' && nf
  const [mode, setMode] = useState('upload')
  const [file, setFile] = useState('')
  const [text, setText] = useState('')
  const [show, setShow] = useState(false)

  if (!open) {
    return (
      <div className="card">
        <p>Aktuell gibt es keine offene Nachforderung.</p>
        <div className="actions" style={{ justifyContent: 'flex-start' }}><button className="btn primary" onClick={() => go('overview')}>Zur Übersicht</button></div>
      </div>
    )
  }
  const eltern = nf.docs.includes('einkommen_vater') ? 'Vater' : nf.docs.includes('einkommen_mutter') ? 'Mutter' : null
  const names = nf.docs.map((k) => NACHWEISE[k].label).join(', ')
  const err = mode === 'upload' ? (!file && 'Bitte wähle eine Datei aus.') : (text.trim().length < 10 && 'Bitte beschreibe kurz deine Kontaktversuche (mindestens 10 Zeichen).')

  const send = () => {
    setShow(true)
    if (err) return
    answerNachforderung(mode === 'upload' ? { typ: 'upload', file } : { typ: 'keine-mitwirkung', text })
  }

  return (
    <div className="stack">
      <div className="page-head">
        <button className="crumb" onClick={() => go('status')}><ChevronLeft size={16} /> Mein Antrag</button>
        <h1>Fehlende Unterlage nachreichen</h1>
        <p>Für die weitere Bearbeitung benötigen wir noch folgende Unterlage:</p>
      </div>

      <Callout tone="warn" title={names}>
        <div className="small">{nf.grund}</div>
        <div className="small" style={{ marginTop: 4 }}>Frist: <strong>{fmtDate(nf.frist)}</strong></div>
      </Callout>

      <div className="card stack">
        <h3>Wie möchtest du fortfahren?</h3>
        <label className={`radio-card${mode === 'upload' ? ' on' : ''}`}>
          <input type="radio" checked={mode === 'upload'} onChange={() => setMode('upload')} />
          <Upload size={20} />
          <div style={{ flex: 1 }}>
            <strong>Dokument nachreichen</strong>
            <div className="hint">Lade die Unterlage als PDF hoch (max. 10 MB).</div>
            {mode === 'upload' && (
              <div style={{ marginTop: 10 }}>
                <label className="btn secondary small" style={{ cursor: 'pointer' }}>
                  <Paperclip size={15} /> Datei auswählen
                  <input type="file" accept=".pdf,image/*" hidden onChange={(e) => e.target.files[0] && setFile(e.target.files[0].name)} />
                </label>
                {file && <span className="file-name" style={{ marginLeft: 10 }}><Check size={14} /> {file}</span>}
              </div>
            )}
          </div>
        </label>
        {eltern && (
          <label className={`radio-card${mode === 'keine' ? ' on' : ''}`}>
            <input type="radio" checked={mode === 'keine'} onChange={() => setMode('keine')} />
            <Users size={20} />
            <div style={{ flex: 1 }}>
              <strong>Mein {eltern} wirkt nicht mit</strong>
              <div className="hint">Ich kann die Unterlage nicht beibringen, weil mein {eltern} nicht mitwirkt.</div>
              {mode === 'keine' && (
                <div style={{ marginTop: 10 }}>
                  <textarea className={`input${show && err ? ' err' : ''}`} rows={3} placeholder="Deine Kontaktversuche, z. B. Datum und Art der Anfrage" value={text} onChange={(e) => setText(e.target.value)} />
                </div>
              )}
            </div>
          </label>
        )}
        {show && err && <p className="err-msg">{err}</p>}
        {mode === 'keine' && <Callout tone="info" title="Hinweis">In diesem Fall prüft das Amt, ob eine Vorausleistung möglich ist. Du wirst über die nächsten Schritte informiert.</Callout>}
        <div className="actions"><button className="btn primary" onClick={send}>Antwort senden</button></div>
      </div>
    </div>
  )
}

/* =============== Dokumente =============== */
export function DocsPage() {
  const { s, go } = useStore()
  const req = requiredDocs(s.form)
  return (
    <div className="stack">
      <div className="page-head"><h1>Dokumente</h1><p>Alle Nachweise zu deinem Antrag mit aktuellem Status.</p></div>
      <div className="card">
        {req.map((k) => (
          <div className="doc-row" key={k}>
            <FileText size={22} className="muted" />
            <div className="grow">
              <strong>{NACHWEISE[k].label}</strong>
              {s.docs[k].file && <div className="file-name"><Paperclip size={14} /> {s.docs[k].file}</div>}
            </div>
            <DocChip status={s.docs[k].status} />
          </div>
        ))}
        {(!s.app || s.app.phase === 'entwurf') && (
          <div className="actions"><button className="btn secondary" onClick={() => { s.app ? go('wizard') : go('overview') }}>{s.app ? 'Im Antrag bearbeiten' : 'Antrag starten'}</button></div>
        )}
      </div>
    </div>
  )
}

/* =============== Nachrichten =============== */
export function MessagesPage() {
  const { s, markRead } = useStore()
  useEffect(() => () => markRead(), [markRead])
  return (
    <div className="stack">
      <div className="page-head"><h1>Nachrichten</h1><p>Benachrichtigungen zu deinem Antrag.</p></div>
      <div className="card">
        {s.messages.length === 0 && <p className="muted">Noch keine Nachrichten.</p>}
        {s.messages.map((m) => (
          <div className="msg" key={m.id}>
            <span className={`dotn${m.read ? ' read' : ''}`} />
            <div>
              <strong>{m.title}</strong>
              <div className="small muted">{fmtDate(m.ts)}</div>
              <div>{m.text}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* =============== Bescheid =============== */
export function BescheidPage() {
  const { s, toast } = useStore()
  const b = s.app?.bescheid
  if (!b) return <div className="card"><p>Es liegt noch kein Bescheid vor.</p></div>
  const ok = b.ergebnis === 'Bewilligung'
  const zeitraum = s.form.semesterbeginn.startsWith('Winter') ? 'Oktober 2026 bis September 2027' : 'April 2027 bis März 2028'
  return (
    <div className="stack">
      <div className="page-head row between wrap">
        <div><h1>Bescheid</h1><p>Antrag {s.app.nummer} · {fmtDate(b.datum)}</p></div>
        <StatusChip status={s.app.status} />
      </div>
      <div className="card">
        {ok ? (
          <>
            <Callout tone="ok" title="Dein Antrag wurde bewilligt">Du erhältst eine monatliche Förderung.</Callout>
            <div className="center" style={{ margin: '22px 0' }}>
              <div className="muted small">Monatlicher Förderbetrag</div>
              <div className="amount">{fmtEuro(b.betrag)}</div>
              <div className="muted small">Bewilligungszeitraum: {zeitraum}</div>
            </div>
            {b.vorausleistung && <Callout tone="info" title="Vorausleistung">Die Förderung wird als Vorausleistung gezahlt, weil dein Elternteil nicht mitgewirkt hat. Das Amt klärt die Rückforderung direkt mit dem Elternteil.</Callout>}
          </>
        ) : (
          <>
            <Callout tone="danger" title="Dein Antrag wurde abgelehnt">{b.grund}</Callout>
            <p className="muted" style={{ marginTop: 14 }}>Du kannst innerhalb eines Monats Widerspruch einlegen.</p>
          </>
        )}
        <EinfachBescheid b={b} zeitraum={zeitraum} />
        <p className="hint" style={{ marginTop: 14 }}>Beträge sind im Prototyp simuliert und keine echte BAföG-Berechnung.</p>
        <div className="actions"><button className="btn secondary" onClick={() => toast('Im Prototyp nicht verfügbar')}><Download size={16} /> Bescheid als PDF</button></div>
      </div>
    </div>
  )
}

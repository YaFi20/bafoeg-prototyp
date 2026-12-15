import { useEffect, useRef, useState } from 'react'
import { Bot, Send, X } from 'lucide-react'
import { useStore } from './store.jsx'
import { NACHWEISE, fmtDate, fmtEuro, requiredDocs } from './data.js'

const CHIPS = ['Wo steht mein Antrag?', 'Was fehlt noch?', 'Wie lange dauert das?', 'Mein Elternteil wirkt nicht mit', 'Was ist Vorausleistung?']

// Regelbasierte Antworten, die den aktuellen Antragsstand kennen (simuliert, keine echte KI)
function reply(raw, s) {
  const q = raw.toLowerCase()
  const app = s.app
  const out = !s.form.vorname || s.page === 'login' || s.page === 'check'
  const has = (re) => re.test(q)

  if (has(/vorausleistung/)) {
    return { text: 'Vorausleistung heißt: Du bekommst BAföG, obwohl ein Elternteil seine Unterlagen nicht gibt. Das Amt zahlt zuerst an dich und holt sich das Geld später bei dem Elternteil zurück.' }
  }
  if (has(/mitwirk|eltern|vater|mutter|kontakt|will nicht|weigert/)) {
    return {
      text: 'Wenn dein Elternteil nicht mitwirkt, kannst du das bei der Nachforderung angeben und kurz deine Kontaktversuche beschreiben. Das Amt prüft dann, ob eine Vorausleistung möglich ist.',
      actions: app?.phase === 'nachforderung' ? [{ label: 'Zur Nachforderung', go: 'nachforderung' }] : [],
    }
  }
  if (has(/bescheid|bewillig|abgelehnt|ablehnung|betrag|widerspruch/)) {
    if (app?.bescheid) {
      const b = app.bescheid
      return {
        text: b.ergebnis === 'Bewilligung' ? `Dein Antrag wurde bewilligt: ${fmtEuro(b.betrag)} pro Monat. Auf der Bescheid-Seite kannst du ihn dir in einfacher Sprache erklären lassen.` : 'Dein Antrag wurde abgelehnt. Auf der Bescheid-Seite siehst du den Grund und kannst ihn dir in einfacher Sprache erklären lassen.',
        actions: [{ label: 'Bescheid ansehen', go: 'bescheid' }],
      }
    }
    return { text: 'Es liegt noch kein Bescheid vor. Sobald das Amt entschieden hat, bekommst du eine Nachricht.' }
  }
  if (has(/zurückzieh|zuruckzieh|stornier|abbrechen|löschen/)) {
    return { text: 'Du kannst deinen Antrag solange zurückziehen, bis der Bescheid da ist. Das geht unter „Mein Antrag“.', actions: app && app.phase !== 'entwurf' ? [{ label: 'Zu Mein Antrag', go: 'status' }] : [] }
  }
  if (has(/dauer|wie lange|wann|bearbeitungszeit|schnell/)) {
    return { text: 'Als Erfahrungswert dauert die Bearbeitung einige Wochen. Mit vollständigen Unterlagen geht es am schnellsten, weil das Amt dann nicht nachfordern muss. (Im Prototyp simuliert.)' }
  }
  if (has(/wo steht|status|stand|bearbeitet/)) {
    if (out || !app) {
      return { text: 'Du hast noch keinen Antrag gestellt. Mit dem Förderchecker siehst du in einer Minute, ob sich ein Antrag lohnt.', actions: [{ label: 'Förderchecker starten', go: 'check' }] }
    }
    const nf = app.nachforderung
    const m = {
      entwurf: ['Dein Antrag ist noch ein Entwurf. Du kannst direkt weitermachen.', 'wizard', 'Antrag fortsetzen'],
      eingereicht: [`Dein Antrag ${app.nummer} ist eingegangen. Das Amt prüft, ob alle Unterlagen da sind. Du musst nichts tun.`, 'status', 'Zu Mein Antrag'],
      nachforderung: [`Es fehlt noch: ${nf?.docs.map((k) => NACHWEISE[k].label).join(', ')}. Frist: ${fmtDate(nf?.frist)}.`, 'nachforderung', 'Unterlage nachreichen'],
      erneute_pruefung: ['Das Amt prüft gerade deine Antwort auf die Nachforderung.', 'status', 'Zu Mein Antrag'],
      fachlich: ['Dein Antrag ist vollständig und in der fachlichen Prüfung.', 'status', 'Zu Mein Antrag'],
      entscheidung: ['Dein Antrag ist fertig geprüft. Als Nächstes kommt der Bescheid.', 'status', 'Zu Mein Antrag'],
      bescheid: [`Dein Bescheid liegt vor: ${app.status}.`, 'bescheid', 'Bescheid ansehen'],
      zurueckgezogen: ['Du hast deinen Antrag zurückgezogen. Du kannst jederzeit einen neuen stellen.', 'overview', 'Zur Übersicht'],
    }[app.phase]
    return { text: m[0], actions: [{ label: m[2], go: m[1] }] }
  }
  if (has(/fehlt|unterlage|nachweis|dokument|brauche|mitbringen/)) {
    const nf = app?.nachforderung
    if (app?.phase === 'nachforderung' && nf) {
      return { text: `Das Amt braucht noch: ${nf.docs.map((k) => NACHWEISE[k].label).join(', ')}. Frist: ${fmtDate(nf.frist)}.`, actions: [{ label: 'Unterlage nachreichen', go: 'nachforderung' }] }
    }
    const list = requiredDocs(s.form)
    const missing = app ? list.filter((k) => s.docs[k].status === 'Fehlend') : []
    if (app && missing.length === 0) return { text: 'Alle Unterlagen sind vorhanden. Es fehlt nichts.' }
    return {
      text: app ? `Noch nicht hochgeladen: ${missing.map((k) => NACHWEISE[k].label).join(', ')}. Du kannst trotzdem einreichen, das Amt fordert dann nach.` : `Du brauchst: ${list.map((k) => NACHWEISE[k].label).join(', ')}.`,
      actions: app?.phase === 'entwurf' ? [{ label: 'Antrag fortsetzen', go: 'wizard' }] : [],
    }
  }
  if (has(/anspruch|förder|berechtigt|checker|lohnt|chance/)) {
    return { text: 'Mit dem Förderchecker bekommst du in fünf Fragen eine grobe Einschätzung, ohne dich anzumelden.', actions: [{ label: 'Förderchecker starten', go: 'check' }] }
  }
  if (has(/mensch|mitarbeiter|sachbearbeit|hotline|telefon|berater/)) {
    return { text: 'Im echten Portal würde ich dich hier an die Sachbearbeitung übergeben. Im Prototyp ist das nur angedeutet.' }
  }
  if (has(/danke|super|top|perfekt/)) return { text: 'Gern! Sag Bescheid, wenn du noch etwas wissen willst.' }
  if (has(/hallo|hi\b|moin|guten (tag|morgen|abend)|servus/)) return { text: 'Hallo! Wie kann ich helfen?' }
  return { text: 'Das kann ich im Prototyp noch nicht beantworten. Probier eine der Fragen unten, oder frag nach Status, Unterlagen, Dauer oder Bescheid.' }
}

export function Chat() {
  const { s, go, startApp } = useStore()
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const [msgs, setMsgs] = useState(() => [
    { from: 'bot', text: `Hallo${s.form.vorname ? ' ' + s.form.vorname : ''}! Ich bin der BAföG-Assistent. Ich kenne den Stand deines Antrags und beantworte dir typische Fragen.` },
  ])
  const end = useRef(null)
  const timer = useRef(null)

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs, typing, open])
  useEffect(() => () => clearTimeout(timer.current), [])

  const send = (raw) => {
    const t = raw.trim()
    if (!t || typing) return
    setMsgs((m) => [...m, { from: 'me', text: t }])
    setText('')
    setTyping(true)
    timer.current = setTimeout(() => {
      setMsgs((m) => [...m, { from: 'bot', ...reply(t, s) }])
      setTyping(false)
    }, 650)
  }

  const run = (a) => {
    if (a.go === 'wizard' && !s.app) startApp()
    else go(a.go)
    if (window.innerWidth < 860) setOpen(false)
  }

  return (
    <>
      {open && (
        <section className="chat-panel" aria-label="BAföG-Assistent">
          <header className="chat-head">
            <Bot size={20} />
            <div style={{ flex: 1 }}>
              <strong>BAföG-Assistent</strong>
              <div className="chat-sub">Simuliert · vorgefertigte Antworten</div>
            </div>
            <button className="chat-x" onClick={() => setOpen(false)} aria-label="Chat schließen"><X size={18} /></button>
          </header>
          <div className="chat-body" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`bubble ${m.from}`}>
                {m.text}
                {m.actions?.length > 0 && (
                  <div className="bubble-actions">
                    {m.actions.map((a) => (<button key={a.label} className="btn secondary small" onClick={() => run(a)}>{a.label}</button>))}
                  </div>
                )}
              </div>
            ))}
            {typing && <div className="bubble bot typing" aria-label="Assistent schreibt"><i /><i /><i /></div>}
            <div ref={end} />
          </div>
          <div className="chat-chips">
            {CHIPS.map((c) => (<button key={c} className="chip info" onClick={() => send(c)}>{c}</button>))}
          </div>
          <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(text) }}>
            <input className="input" placeholder="Frag etwas zu deinem Antrag…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Nachricht" />
            <button className="btn primary" aria-label="Senden" disabled={!text.trim() || typing}><Send size={16} /></button>
          </form>
        </section>
      )}
      <button className="chat-fab" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Chat schließen' : 'BAföG-Assistent öffnen'} aria-expanded={open}>
        {open ? <X size={22} /> : <Bot size={22} />}
        {!open && <span>Assistent</span>}
      </button>
    </>
  )
}

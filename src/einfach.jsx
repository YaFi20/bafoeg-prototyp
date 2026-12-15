import { useEffect, useState } from 'react'
import { Sparkles, Volume2, VolumeX } from 'lucide-react'
import { fmtEuro } from './data.js'

// Regelbasierte "KI-Erklärung" in einfacher Sprache (simuliert)
function build(b, zeitraum) {
  if (b.ergebnis === 'Bewilligung') {
    return {
      points: [
        'Du bekommst BAföG.',
        `Das Amt zahlt dir jeden Monat ${fmtEuro(b.betrag)}.`,
        `Das gilt für diese Zeit: ${zeitraum}.`,
        ...(b.vorausleistung
          ? ['Ein Elternteil hat eine Unterlage nicht gegeben. Du bekommst das Geld trotzdem. Das Amt holt es später bei deinen Eltern zurück. Darum musst du dich nicht kümmern.']
          : []),
      ],
      todo: [
        'Im Moment musst du nichts tun.',
        'Sag dem Amt Bescheid, wenn sich etwas ändert. Zum Beispiel: Du ziehst um. Du wechselst den Studiengang. Du verdienst mehr Geld.',
        'Vor dem Ende der Zeit musst du einen neuen Antrag stellen.',
      ],
      words: [
        ['Bescheid', 'Ein Brief vom Amt mit der Entscheidung.'],
        ['Bewilligung', 'Das Amt sagt Ja zu deinem Antrag.'],
        ['Bewilligungszeitraum', 'Die Zeit, für die du Geld bekommst.'],
        ...(b.vorausleistung ? [['Vorausleistung', 'Du bekommst das Geld zuerst vom Amt. Das Amt holt es sich später bei deinen Eltern.']] : []),
      ],
    }
  }
  const g = b.grund || ''
  const grund = /Vermögen/i.test(g)
    ? 'Der Grund: Du hast zu viel Erspartes. Die Grenze liegt bei 15.000 €.'
    : /Einkommen/i.test(g)
      ? 'Der Grund: Das Einkommen deiner Eltern ist zu hoch.'
      : 'Der Grund: Du erfüllst nicht alle Bedingungen für BAföG.'
  return {
    points: ['Du bekommst kein BAföG.', grund, 'Das heißt: Dein Antrag war nicht erfolgreich.'],
    todo: [
      'Du bist nicht einverstanden? Dann kannst du widersprechen.',
      'Dafür hast du 1 Monat Zeit. Schreib dem Amt, dass du widersprichst.',
      'Hilfe bekommst du in der Beratung an deiner Hochschule.',
    ],
    words: [
      ['Bescheid', 'Ein Brief vom Amt mit der Entscheidung.'],
      ['Ablehnung', 'Das Amt sagt Nein zu deinem Antrag.'],
      ['Widerspruch', 'Du sagst dem Amt: Ich bin mit der Entscheidung nicht einverstanden.'],
    ],
  }
}

export function EinfachBescheid({ b, zeitraum }) {
  const [open, setOpen] = useState(false)
  const [reading, setReading] = useState(false)
  const e = build(b, zeitraum)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => () => { try { window.speechSynthesis?.cancel() } catch { /* nicht verfügbar */ } }, [])

  const speak = () => {
    try {
      const synth = window.speechSynthesis
      if (reading) { synth.cancel(); setReading(false); return }
      const u = new SpeechSynthesisUtterance([...e.points, 'Was musst du tun?', ...e.todo].join(' '))
      u.lang = 'de-DE'
      u.onend = () => setReading(false)
      synth.speak(u)
      setReading(true)
    } catch { /* Vorlesen nicht verfügbar */ }
  }

  return (
    <div style={{ marginTop: 18 }}>
      <button className="btn secondary" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <Sparkles size={16} /> {open ? 'Erklärung ausblenden' : 'In einfacher Sprache erklären'}
      </button>
      {open && (
        <div className="easy" role="region" aria-label="Bescheid in einfacher Sprache">
          <div className="row between wrap" style={{ marginBottom: 10 }}>
            <span className="chip info"><Sparkles size={13} /> Einfach erklärt (KI, simuliert)</span>
            {canSpeak && (
              <button className="btn secondary small" onClick={speak}>
                {reading ? <VolumeX size={15} /> : <Volume2 size={15} />} {reading ? 'Stopp' : 'Vorlesen'}
              </button>
            )}
          </div>
          <h3>Das steht in deinem Bescheid</h3>
          <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <h3>Was musst du tun?</h3>
          <ul>{e.todo.map((p) => <li key={p}>{p}</li>)}</ul>
          <h3>Schwere Wörter</h3>
          <dl className="kv" style={{ margin: 0, gridTemplateColumns: '170px 1fr' }}>
            {e.words.map(([w, t]) => (<div key={w} style={{ display: 'contents' }}><dt>{w}</dt><dd style={{ fontWeight: 500 }}>{t}</dd></div>))}
          </dl>
        </div>
      )}
    </div>
  )
}

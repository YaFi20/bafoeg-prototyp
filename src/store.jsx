import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  STATUS,
  emptyDocs,
  emptyForm,
  requiredDocs,
  addDays,
  sampleForm,
  suggestBetrag,
  NACHWEISE,
} from './data.js'

const KEY = 'bafoeg-prototyp-v1'

const initial = () => ({
  role: 'student', // 'student' | 'amt'
  page: 'login',
  wizardStep: 1,
  form: emptyForm(),
  docs: emptyDocs(),
  app: null,
  messages: [],
  toast: null,
  check: {
    step: 1,
    a: { staat: 'Deutsch', alter: '', wohnen: 'Eigene Wohnung', einkommen: '', vermoegen: '', eltern: '' },
  },
})

const load = () => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial(), ...JSON.parse(raw), toast: null }
  } catch {
    // Speicher nicht verfügbar: dann startet der Prototyp einfach leer
  }
  return initial()
}

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const log = (n, text) => n.app.history.push({ ts: new Date().toISOString(), text })
const msg = (n, title, text) =>
  n.messages.unshift({ id: crypto.randomUUID(), ts: new Date().toISOString(), title, text, read: false })

export function StoreProvider({ children }) {
  const [s, setS] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...s, toast: null }))
    } catch {
      // ignorieren
    }
  }, [s])

  useEffect(() => {
    if (!s.toast) return
    const t = setTimeout(() => setS((p) => ({ ...p, toast: null })), 3200)
    return () => clearTimeout(t)
  }, [s.toast])

  const mutate = useCallback((fn) => {
    setS((prev) => {
      const n = structuredClone(prev)
      fn(n)
      return n
    })
  }, [])

  const actions = useMemo(
    () => ({
      go: (page) => mutate((n) => { n.page = page; window.scrollTo(0, 0) }),
      setRole: (role) =>
        mutate((n) => {
          n.role = role
          n.page =
            role === 'amt'
              ? 'cases'
              : n.page === 'login' || n.page === 'check'
                ? n.page
                : n.app && n.app.phase !== 'entwurf'
                  ? 'status'
                  : 'overview'
          window.scrollTo(0, 0)
        }),
      toast: (text) => mutate((n) => { n.toast = text }),
      register: ({ vorname, nachname, email }) =>
        mutate((n) => {
          n.form.vorname = vorname
          n.form.nachname = nachname
          n.form.email = email
          n.page = 'overview'
        }),
      setCheck: (patch) => mutate((n) => { Object.assign(n.check.a, patch) }),
      setCheckStep: (step) => mutate((n) => { n.check.step = step; window.scrollTo(0, 0) }),
      applyCheck: () =>
        mutate((n) => {
          const a = n.check.a
          n.form.staatsangehoerigkeit = a.staat
          n.form.wohnform = a.wohnen
          n.form.einkommen = a.einkommen
          n.form.vermoegen = a.vermoegen
          n.page = 'login'
          n.toast = 'Angaben aus dem Förderchecker übernommen'
          window.scrollTo(0, 0)
        }),
      updateForm: (patch) => mutate((n) => { Object.assign(n.form, patch) }),
      setDoc: (key, file) =>
        mutate((n) => {
          n.docs[key] = file ? { status: 'Eingereicht', file } : { status: 'Fehlend', file: null }
        }),
      setStep: (step) => mutate((n) => { n.wizardStep = step; window.scrollTo(0, 0) }),
      fillSample: () =>
        mutate((n) => {
          n.form = sampleForm(n.form)
          n.docs.studienbescheinigung = { status: 'Eingereicht', file: 'Studienbescheinigung_WS2026.pdf' }
          n.docs.mietvertrag = { status: 'Eingereicht', file: 'Mietvertrag.pdf' }
          n.docs.einkommen_mutter = { status: 'Eingereicht', file: 'Formblatt3_Mutter.pdf' }
          n.docs.einkommen_vater = { status: 'Fehlend', file: null }
          n.toast = 'Beispieldaten eingefügt – die Einkommenserklärung des Vaters fehlt bewusst'
        }),
      startApp: () =>
        mutate((n) => {
          n.app = {
            nummer: null,
            status: STATUS.ENTWURF,
            phase: 'entwurf',
            submittedAt: null,
            history: [],
            nachforderung: null,
            bescheid: null,
            vorausleistung: false,
          }
          n.wizardStep = 1
          n.page = 'wizard'
          window.scrollTo(0, 0)
        }),
      submit: () =>
        mutate((n) => {
          const nr = 'BA-' + String(Math.floor(100 + Math.random() * 900))
          n.app.nummer = nr
          n.app.status = STATUS.EINGEREICHT
          n.app.phase = 'eingereicht'
          n.app.submittedAt = new Date().toISOString()
          log(n, 'Antrag eingereicht')
          msg(n, 'Antrag eingegangen', `Dein Antrag ${nr} ist eingegangen. Das Amt prüft jetzt die Vollständigkeit.`)
          n.page = 'confirm'
          window.scrollTo(0, 0)
        }),
      withdraw: () =>
        mutate((n) => {
          n.app.status = STATUS.ZURUECKGEZOGEN
          n.app.phase = 'zurueckgezogen'
          log(n, 'Antrag zurückgezogen')
          msg(n, 'Antrag zurückgezogen', 'Du hast deinen Antrag zurückgezogen.')
          n.toast = 'Antrag zurückgezogen'
          n.page = 'status'
        }),
      resetApp: () =>
        mutate((n) => {
          n.app = null
          n.docs = emptyDocs()
          n.messages = []
          n.wizardStep = 1
          n.form = { ...emptyForm(), vorname: n.form.vorname, nachname: n.form.nachname, email: n.form.email }
          n.page = 'overview'
        }),
      resetAll: () => setS(initial()),
      markRead: () => mutate((n) => { n.messages.forEach((m) => (m.read = true)) }),

      // Studierende: Nachforderung beantworten
      answerNachforderung: ({ typ, file, text }) =>
        mutate((n) => {
          const nf = n.app.nachforderung
          if (typ === 'upload') {
            nf.docs.forEach((k) => {
              n.docs[k] = { status: 'Eingereicht', file }
            })
            nf.antwort = { typ, file }
            nf.status = 'Erfüllt'
            log(n, `Nachweis nachgereicht (${file})`)
          } else {
            nf.antwort = { typ, text }
            nf.mitwirkung = 'Verweigert'
            log(n, 'Fehlende Mitwirkung gemeldet')
          }
          n.app.phase = 'erneute_pruefung'
          n.app.status = STATUS.IN_PRUEFUNG
          msg(n, 'Antwort gesendet', 'Deine Antwort auf die Nachforderung wurde übermittelt. Das Amt prüft erneut.')
          n.toast = 'Antwort gesendet'
          n.page = 'status'
          window.scrollTo(0, 0)
        }),

      // ---- Sachbearbeitung (Ausblick) ----
      amtCheckComplete: () =>
        mutate((n) => {
          const missing = requiredDocs(n.form).filter((k) => n.docs[k].status === 'Fehlend')
          if (missing.length === 0) {
            requiredDocs(n.form).forEach((k) => (n.docs[k].status = 'In Prüfung'))
            n.app.phase = 'fachlich'
            n.app.status = STATUS.IN_PRUEFUNG
            log(n, 'Vollständigkeit geprüft – Unterlagen vollständig')
            msg(n, 'Unterlagen vollständig', 'Dein Antrag ist vollständig und geht in die fachliche Prüfung.')
            n.toast = 'Antrag ist vollständig'
          } else {
            n.toast = 'Es fehlen Unterlagen – bitte Nachforderung erstellen'
          }
        }),
      amtSendNachforderung: (grund) =>
        mutate((n) => {
          const missing = requiredDocs(n.form).filter((k) => n.docs[k].status === 'Fehlend')
          n.app.nachforderung = {
            grund,
            docs: missing,
            frist: addDays(14),
            status: 'Offen',
            mitwirkung: 'Angefragt',
            antwort: null,
          }
          requiredDocs(n.form).forEach((k) => {
            if (n.docs[k].status === 'Eingereicht') n.docs[k].status = 'In Prüfung'
          })
          n.app.phase = 'nachforderung'
          n.app.status = STATUS.NACHFORDERUNG
          log(n, `Nachforderung gesendet: ${missing.map((k) => NACHWEISE[k].label).join(', ')}`)
          msg(
            n,
            'Nachforderung: Unterlage fehlt',
            `Für deinen Antrag fehlt: ${missing.map((k) => NACHWEISE[k].label).join(', ')}. Bitte bis zur Frist antworten.`,
          )
          n.toast = 'Nachforderung gesendet'
        }),
      amtAcceptNachweis: () =>
        mutate((n) => {
          n.app.nachforderung.docs.forEach((k) => (n.docs[k].status = 'Akzeptiert'))
          requiredDocs(n.form).forEach((k) => {
            if (n.docs[k].status === 'In Prüfung') n.docs[k].status = 'Akzeptiert'
          })
          n.app.phase = 'fachlich'
          n.app.status = STATUS.IN_PRUEFUNG
          log(n, 'Nachweis akzeptiert – Vollständigkeit hergestellt')
          msg(n, 'Nachweis akzeptiert', 'Dein Nachweis wurde akzeptiert. Der Antrag geht in die fachliche Prüfung.')
          n.toast = 'Nachweis akzeptiert'
        }),
      amtGrantVorausleistung: () =>
        mutate((n) => {
          n.app.nachforderung.status = 'Aufgehoben'
          n.app.vorausleistung = true
          requiredDocs(n.form).forEach((k) => {
            if (n.docs[k].status === 'In Prüfung') n.docs[k].status = 'Akzeptiert'
          })
          n.app.phase = 'fachlich'
          n.app.status = STATUS.IN_PRUEFUNG
          log(n, 'Vorausleistung geprüft – Nachforderung aufgehoben')
          msg(
            n,
            'Vorausleistung möglich',
            'Da dein Elternteil nicht mitwirkt, wird eine Vorausleistung geprüft. Der Antrag geht in die fachliche Prüfung.',
          )
          n.toast = 'Vorausleistung vorgemerkt'
        }),
      amtFinishPruefung: () =>
        mutate((n) => {
          n.app.phase = 'entscheidung'
          n.app.status = STATUS.ENTSCHEIDUNGSBEREIT
          log(n, 'Fachliche Prüfung abgeschlossen')
          n.toast = 'Antrag ist entscheidungsbereit'
        }),
      // Demo-Abkürzung: eingereichten Antrag direkt bis zum Bescheid bringen
      skipToBescheid: () =>
        mutate((n) => {
          if (!n.app || n.app.phase === 'entwurf' || n.app.bescheid) return
          requiredDocs(n.form).forEach((k) => {
            n.docs[k] = { status: 'Akzeptiert', file: n.docs[k].file || 'Nachweis.pdf' }
          })
          n.app.bescheid = {
            ergebnis: 'Bewilligung',
            betrag: suggestBetrag(n.form),
            datum: new Date().toISOString(),
            grund: '',
            vorausleistung: false,
          }
          n.app.phase = 'bescheid'
          n.app.status = STATUS.BEWILLIGT
          log(n, 'Demo: bis zum Bescheid übersprungen')
          msg(n, 'Dein Bescheid ist da', 'Dein Antrag wurde bewilligt.')
          n.page = 'bescheid'
          window.scrollTo(0, 0)
        }),
      amtBescheid: ({ ergebnis, betrag, grund }) =>
        mutate((n) => {
          const ok = ergebnis === 'Bewilligung'
          n.app.bescheid = {
            ergebnis,
            betrag: ok ? Number(betrag) : 0,
            datum: new Date().toISOString(),
            grund: ok ? '' : grund,
            vorausleistung: ok && n.app.vorausleistung,
          }
          n.app.phase = 'bescheid'
          n.app.status = ok ? STATUS.BEWILLIGT : STATUS.ABGELEHNT
          log(n, ok ? 'Bescheid freigegeben: Bewilligung' : 'Bescheid freigegeben: Ablehnung')
          msg(n, 'Dein Bescheid ist da', ok ? 'Dein Antrag wurde bewilligt.' : 'Dein Antrag wurde abgelehnt.')
          n.toast = 'Bescheid freigegeben'
        }),
    }),
    [mutate],
  )

  const value = useMemo(() => ({ s, ...actions }), [s, actions])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

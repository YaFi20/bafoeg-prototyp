// Statuswerte laut Domänenmodell der Präsentation
export const STATUS = {
  ENTWURF: 'Entwurf',
  EINGEREICHT: 'Eingereicht',
  IN_PRUEFUNG: 'In Prüfung',
  NACHFORDERUNG: 'Nachforderung offen',
  ENTSCHEIDUNGSBEREIT: 'Entscheidungsbereit',
  BEWILLIGT: 'Bewilligt',
  ABGELEHNT: 'Abgelehnt',
  ZURUECKGEZOGEN: 'Zurückgezogen',
}

export const NACHWEISE = {
  studienbescheinigung: {
    label: 'Studienbescheinigung',
    hint: 'Immatrikulationsbescheinigung deiner Hochschule (PDF)',
  },
  mietvertrag: {
    label: 'Mietvertrag',
    hint: 'Nur bei eigener Wohnung',
  },
  einkommen_mutter: {
    label: 'Einkommenserklärung der Mutter',
    hint: 'Formblatt 3 – Angaben zum Einkommen',
  },
  einkommen_vater: {
    label: 'Einkommenserklärung des Vaters',
    hint: 'Formblatt 3 – Angaben zum Einkommen',
  },
}

export const HOCHSCHULEN = [
  'Technische Hochschule Augsburg',
  'Universität Augsburg',
  'Ludwig-Maximilians-Universität München',
  'Technische Universität München',
  'Hochschule München',
  'Andere Hochschule',
]

export const emptyForm = () => ({
  vorname: '',
  nachname: '',
  geburtsdatum: '',
  staatsangehoerigkeit: 'Deutsch',
  email: '',
  telefon: '',
  hochschule: '',
  studiengang: '',
  fachsemester: '',
  antragsart: 'Erstantrag',
  semesterbeginn: 'Wintersemester 2026/27',
  wohnform: 'Eigene Wohnung',
  miete: '',
  einkommen: '',
  vermoegen: '',
  mutter: true,
  muttername: '',
  vater: true,
  vatername: '',
  richtigkeit: false,
})

export const emptyDocs = () => ({
  studienbescheinigung: { status: 'Fehlend', file: null },
  mietvertrag: { status: 'Fehlend', file: null },
  einkommen_mutter: { status: 'Fehlend', file: null },
  einkommen_vater: { status: 'Fehlend', file: null },
})

export const requiredDocs = (form) => {
  const r = ['studienbescheinigung']
  if (form.wohnform === 'Eigene Wohnung') r.push('mietvertrag')
  if (form.mutter) r.push('einkommen_mutter')
  if (form.vater) r.push('einkommen_vater')
  return r
}

export const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '–'

export const fmtEuro = (n) =>
  Number(n || 0).toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

export const addDays = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

// Beispielrechnung – simuliert, keine echte BAföG-Berechnung
export const suggestBetrag = (form) => {
  const wohn = form.wohnform === 'Eigene Wohnung' ? 380 : 59
  const eigen = Math.max(0, Number(form.einkommen || 0) - 603)
  return Math.max(0, 475 + wohn - eigen)
}

export const suggestAblehnung = (form) => Number(form.vermoegen || 0) > 15000

// Beispieldaten zum schnellen Durchklicken in der Präsentation
export const sampleForm = (base) => ({
  ...base,
  vorname: base.vorname || 'Alex',
  nachname: base.nachname || 'Beispiel',
  geburtsdatum: '2004-03-14',
  staatsangehoerigkeit: 'Deutsch',
  email: base.email || 'alex.beispiel@example.com',
  telefon: '+49 176 1234567',
  hochschule: 'Technische Hochschule Augsburg',
  studiengang: 'Wirtschaftsinformatik',
  fachsemester: '3',
  antragsart: 'Folgeantrag',
  wohnform: 'Eigene Wohnung',
  miete: '420',
  einkommen: '300',
  vermoegen: '1200',
  mutter: true,
  muttername: 'Sabine Beispiel',
  vater: true,
  vatername: 'Thomas Beispiel',
})

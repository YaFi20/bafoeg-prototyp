import { Children, cloneElement, isValidElement, useId } from 'react'
import { Check, Info, TriangleAlert, CircleCheck, CircleX, Clock } from 'lucide-react'
import { STATUS } from './data.js'

const TONE = {
  [STATUS.ENTWURF]: 'neutral',
  [STATUS.EINGEREICHT]: 'info',
  [STATUS.IN_PRUEFUNG]: 'info',
  [STATUS.NACHFORDERUNG]: 'warn',
  [STATUS.ENTSCHEIDUNGSBEREIT]: 'info',
  [STATUS.BEWILLIGT]: 'ok',
  [STATUS.ABGELEHNT]: 'danger',
  [STATUS.ZURUECKGEZOGEN]: 'neutral',
}
export const StatusChip = ({ status }) => <span className={`chip ${TONE[status] || 'neutral'}`}>{status}</span>

const DOC_TONE = { Fehlend: 'warn', Eingereicht: 'info', 'In Prüfung': 'info', Akzeptiert: 'ok', Beanstandet: 'danger' }
export const DocChip = ({ status }) => <span className={`chip ${DOC_TONE[status] || 'neutral'}`}>{status}</span>

export const Callout = ({ tone = 'info', title, children, icon }) => {
  const Icon = icon || (tone === 'warn' ? TriangleAlert : tone === 'ok' ? CircleCheck : tone === 'danger' ? CircleX : Info)
  return (
    <div className={`callout ${tone}`}>
      <Icon size={20} />
      <div>
        {title && <strong className="ctitle">{title}</strong>}
        {children}
      </div>
    </div>
  )
}

export function Field({ label, required, optional, error, hint, full, children }) {
  const id = useId()
  const only = Children.count(children) === 1 && isValidElement(children)
  return (
    <div className={`field${full ? ' full' : ''}`}>
      <label htmlFor={id}>
        {label} {required && <span className="req">*</span>} {optional && <span className="opt">(optional)</span>}
      </label>
      {only ? cloneElement(children, { id, 'aria-invalid': error ? true : undefined }) : children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && (
        <span className="err-msg">
          <TriangleAlert size={14} /> {error}
        </span>
      )}
    </div>
  )
}

// ---- Zeitstrahl für den Antragsstatus ----
export function buildTimeline(app) {
  const hasNF = !!app.nachforderung
  const steps = [
    { key: 'eingereicht', label: 'Antrag eingereicht' },
    { key: 'vollstaendig', label: 'Vollständigkeit geprüft' },
    ...(hasNF
      ? [
          { key: 'nachweis', label: 'Nachweis nachreichen' },
          { key: 'erneut', label: 'Erneute Prüfung' },
        ]
      : []),
    { key: 'fachlich', label: 'Fachliche Prüfung' },
    { key: 'bescheid', label: 'Bescheid erhalten' },
  ]
  const curKey = {
    eingereicht: 'vollstaendig',
    nachforderung: 'nachweis',
    erneute_pruefung: 'erneut',
    fachlich: 'fachlich',
    entscheidung: 'fachlich',
    bescheid: null,
    zurueckgezogen: null,
  }[app.phase]
  const done = app.phase === 'bescheid'
  const withdrawn = app.phase === 'zurueckgezogen'
  const curIdx = curKey ? steps.findIndex((s) => s.key === curKey) : done ? steps.length : -1
  return steps.map((s, i) => ({
    ...s,
    state: withdrawn
      ? 'todo'
      : i < curIdx
        ? 'done'
        : i === curIdx
          ? s.key === 'nachweis'
            ? 'alert'
            : 'cur'
          : 'todo',
  }))
}

export function Timeline({ app }) {
  const steps = buildTimeline(app)
  return (
    <div className="timeline">
      {steps.map((s) => (
        <div key={s.key} className={`t ${s.state}`}>
          <div className="tdot">
            {s.state === 'done' ? <Check size={16} /> : s.state === 'alert' ? <TriangleAlert size={16} /> : s.state === 'cur' ? <Clock size={15} /> : null}
          </div>
          <div>
            {s.label}
            {(s.state === 'cur' || s.state === 'alert') && <div className="here">Du bist hier</div>}
          </div>
        </div>
      ))}
    </div>
  )
}

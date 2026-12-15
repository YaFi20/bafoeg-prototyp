import { Bell, FileText, Folder, House, Mail, ClipboardCheck, List, RotateCcw, Award, LayoutDashboard } from 'lucide-react'
import { useStore } from './store.jsx'
import { StatusChip } from './ui.jsx'
import { BescheidPage, Confirm, DocsPage, Login, MessagesPage, NachforderungPage, Overview, StatusPage, Wizard } from './student.jsx'
import { Cases, Review } from './amt.jsx'
import { Dashboard } from './dashboard.jsx'
import { Checker } from './checker.jsx'
import { Chat } from './chat.jsx'

const initials = (f) => ((f.vorname[0] || '') + (f.nachname[0] || '')).toUpperCase() || 'ST'

export default function App() {
  const { s, go, setRole, resetAll, skipToBescheid } = useStore()
  const { role, page, form, app, messages, toast } = s
  const unread = messages.filter((m) => !m.read).length
  const loggedOut = (page === 'login' || page === 'check') && role === 'student'

  const studentNav = [
    ['overview', 'Übersicht', House],
    ['status', 'Mein Antrag', FileText],
    ['docs', 'Dokumente', Folder],
    ['messages', 'Nachrichten', Mail],
    ...(app?.bescheid ? [['bescheid', 'Bescheid', Award]] : []),
  ]
  const amtNav = [
    ['cases', 'Fallübersicht', List],
    ['review', 'Antrag prüfen', ClipboardCheck],
    ['dashboard', 'Dashboard', LayoutDashboard],
  ]
  const nav = role === 'amt' ? amtNav : studentNav
  const activePage = page === 'wizard' || page === 'confirm' ? 'overview' : page === 'nachforderung' ? 'status' : page

  const pages = {
    overview: <Overview />, wizard: <Wizard />, confirm: <Confirm />, status: <StatusPage />,
    nachforderung: <NachforderungPage />, docs: <DocsPage />, messages: <MessagesPage />, bescheid: <BescheidPage />,
    cases: <Cases />, review: <Review />, dashboard: <Dashboard />,
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => go(role === 'amt' ? 'cases' : loggedOut ? 'login' : 'overview')}>
          <div className="brand-mark">BP</div>
          <div><div className="brand-name">BAföG-Portal</div><div className="brand-sub">{role === 'amt' ? 'Sachbearbeitung' : 'Antrag online stellen'}</div></div>
        </button>
        <span className="proto-tag">Prototyp</span>
        <div className="spacer" />
        <div className="role-switch" role="group" aria-label="Ansicht wechseln">
          <button className={role === 'student' ? 'on' : ''} onClick={() => setRole('student')}>Studierende:r</button>
          <button className={role === 'amt' ? 'on' : ''} onClick={() => setRole('amt')}>Sachbearbeitung <span style={{ opacity: .7, fontWeight: 500 }}>(Ausblick)</span></button>
        </div>
        {!loggedOut && (
          <div className="user-chip">
            <Bell size={18} className="muted" />
            <div className="avatar">{role === 'amt' ? 'SB' : initials(form)}</div>
            <span className="nm">{role === 'amt' ? 'Sachbearbeitung' : `${form.vorname} ${form.nachname}`}</span>
          </div>
        )}
      </header>

      {loggedOut ? (
        page === 'check' ? <Checker /> : <Login />
      ) : (
        <div className="shell">
          <nav className="sidebar" aria-label="Hauptnavigation">
            {nav.map(([key, label, Icon]) => (
              <button key={key} className={`nav-item${activePage === key ? ' on' : ''}`} onClick={() => go(key)}>
                <Icon size={18} /> {label}
                {key === 'messages' && unread > 0 && <span className="badge">{unread}</span>}
              </button>
            ))}
          </nav>
          <main className="content">{pages[page] || pages.overview}</main>
        </div>
      )}

      <div className="demobar">
        <b>Demo</b>
        <span>Simulierte Daten · kein echtes Portal</span>
        <span className="spacer" />
        {app && <><span>Antragsstatus:</span><StatusChip status={app.status} /></>}
        {role === 'student' && app && app.phase !== 'entwurf' && app.phase !== 'bescheid' && app.phase !== 'zurueckgezogen' && app.phase !== 'nachforderung' && (
          <button className="btn light" onClick={() => setRole('amt')}>Als Sachbearbeitung weiterbearbeiten</button>
        )}
        {role === 'student' && !loggedOut && (
          <button className="btn light" onClick={() => go('check')}>Förderchecker</button>
        )}
        {role === 'student' && app && app.phase !== 'entwurf' && !app.bescheid && app.phase !== 'zurueckgezogen' && (
          <button className="btn light" onClick={skipToBescheid}>Direkt zum Bescheid</button>
        )}
        {role === 'amt' && app && (
          <button className="btn light" onClick={() => setRole('student')}>Zurück zur Studierendenansicht</button>
        )}
        <button className="btn secondary" onClick={resetAll}><RotateCcw size={14} /> Zurücksetzen</button>
      </div>
      {role === 'student' && <Chat />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

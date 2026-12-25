# public-bafoeg-app

Use-Case-App public (BAfoeG-Antrag (Verwaltung)): Prozess, Dienst, Oberflaeche
## Startgerüst der Plattform

Die Dozentin bzw. der Dozent hat ein lauffähiges Gerüst ergänzt (euer README steht oben unverändert):

- **Oberfläche:** https://app.public.bpm.ai.tha.de zeigt die Prozesswerkstatt mit Menü, Anmeldung (Realm a4tha), Prozessen und Studio.
  Sie wird von der Plattform geliefert und in `deploy/dev` des Repos `public-prozesswerkstatt-infra` konfiguriert.
- **Backend (dieses Repo, Go):** `main.go` mit `/healthz` und `/api/bafoeg/info`. Der BFF der Oberfläche reicht Aufrufe auf `/api/bafoeg/**`
  mit der Sitzung des Benutzers an dieses Backend weiter. Hier baut ihr die Fachlogik.
- `Dockerfile` und `.forgejo/workflows/build.yaml`: Bau und Push des Images bei jedem Push auf `main` (Image und Digest im Lauf-Log).
  Tag und Digest tragt ihr in `deploy/dev/service.yaml` des Infra-Repos ein.

Anleitung: https://start.bpm.ai.tha.de (Abschnitt Bauen und Ausrollen).

---

# BAföG-Portal – Klickprototyp

Klickbarer Prototyp für den BAföG-Workflow (Business Process Modelling, THA Augsburg).
Alle Daten sind simuliert, es gibt kein Backend. Der Zustand wird nur im Browser (localStorage) gespeichert.

## Was drin ist
- **Studierende:r (Hauptteil):** Konto anlegen (simuliert) → Antrag in 5 Schritten mit Pflichtfeld-Prüfung → Einreichen → Status/Zeitstrahl → Nachforderung beantworten → Bescheid
- **Sachbearbeitung (Ausblick):** Fallübersicht → Antrag prüfen → Nachforderung senden → Vorausleistung/Nachweis akzeptieren → Bescheid freigeben
- Status-Werte wie im Domänenmodell: Entwurf, Eingereicht, In Prüfung, Nachforderung offen, Entscheidungsbereit, Bewilligt, Abgelehnt, Zurückgezogen
- Oben rechts zwischen den Ansichten wechseln, unten in der Demo-Leiste „Zurücksetzen“
- Im Antrag: „Beispieldaten einfügen“ füllt alles aus (die Einkommenserklärung des Vaters fehlt bewusst → löst die Nachforderung aus)

## Lokal starten
```bash
npm install
npm run dev
```

## Auf Vercel veröffentlichen
1. Ordner als neues GitHub-Repo hochladen (z. B. `bafoeg-prototyp`)
2. Auf vercel.com mit GitHub anmelden → **Add New… → Project** → Repo importieren
3. Vercel erkennt Vite automatisch → **Deploy** (keine Einstellungen nötig)
4. Jeder weitere `git push` deployt automatisch neu

## Struktur
- `src/data.js` – Status, Nachweisarten, Beispieldaten
- `src/store.jsx` – Zustand und alle Aktionen (Prozesslogik)
- `src/student.jsx` – Screens der Studierenden
- `src/amt.jsx` – Screens der Sachbearbeitung
- `src/ui.jsx`, `src/styles.css` – gemeinsame Komponenten und Look

## Deployment

Live: https://bafoeg-prototyp.vercel.app (Vercel, Auto-Deploy bei jedem Push auf `main`).

Umzug auf die THA-Plattform: siehe [`docs/THA-DEPLOYMENT.md`](docs/THA-DEPLOYMENT.md).

# Hinweise für Agenten und Mitarbeitende

Dieses Repo ist der klickbare BAföG-Prototyp (Vite + React). Der Branch `main` wird bei jedem Push automatisch bei Vercel als Production deployt: https://bafoeg-prototyp.vercel.app

## Worum es geht

Klickbarer Prototyp für den BAföG-Antrag (Vorlesung Business Process Modelling, THA Augsburg). Studierende können einen beliebigen Fall durchspielen: Förderchecker, Antrag in fünf Schritten, Nachforderung beantworten, Bescheid, dazu ein Assistent und die Erklärung des Bescheids in einfacher Sprache. Die Sachbearbeitung ist nur ein Ausblick. Alles ist simuliert, nichts davon ist eine echte BAföG-Berechnung oder echte KI. Hintergrund, Prozessfluss, Entscheidungen und offene Ideen stehen in [`docs/PROJEKTKONTEXT.md`](docs/PROJEKTKONTEXT.md). Bitte vor größeren Änderungen lesen.

## Branch-Regel (verbindlich)

**Niemals direkt auf `main` arbeiten oder pushen.**

1. Vor der ersten Änderung einen eigenen Branch anlegen, ausgehend vom aktuellen `main`:
   ```bash
   git checkout main && git pull
   git checkout -b <kurzer-name>
   ```
2. Branch-Namen: `feature/<thema>`, `fix/<thema>` oder `<vorname>/<thema>`, z. B. `feature/chatbot-antworten`.
3. Nur auf diesem Branch committen und pushen: `git push -u origin <branch>`.
4. Änderungen kommen per Pull Request nach `main`. Vorher lokal prüfen, dass `npm run build` ohne Fehler läuft.
5. Beim Start einer Aufgabe zuerst mit `git branch --show-current` prüfen, auf welchem Branch du bist. Steht dort `main`, sofort einen neuen Branch anlegen, bevor du Dateien änderst.
6. Kein Force-Push auf `main`, keine Commits direkt auf `main`, auch nicht für kleine Korrekturen wie Tippfehler oder README.

Ein Push auf einen anderen Branch erzeugt bei Vercel nur ein Preview-Deployment. Die Production-Seite ändert sich erst nach dem Merge nach `main`.

## Projekt in Kürze

- Start lokal: `npm install`, dann `npm run dev`. Build: `npm run build`.
- Nach Änderungen an `src/` für die THA-Plattform `npm run build:tha` ausführen und `webdist/` mitcommitten (siehe `docs/THA-DEPLOYMENT.md`).
- Alle Daten sind simuliert und liegen im Browser (localStorage, Schlüssel `bafoeg-prototyp-v1`). Es gibt kein Backend und keine echten Behördendaten.
- Wichtige Dateien: `src/store.jsx` (Zustand und Aktionen), `src/data.js` (Status, Nachweise, Beispielrechnung), `src/student.jsx` (Studierendenansicht), `src/amt.jsx` (Sachbearbeitung), `src/checker.jsx` (Förderchecker), `src/chat.jsx` (Assistent), `src/einfach.jsx` (Bescheid in einfacher Sprache).
- Texte sind auf Deutsch. Der Prototyp bleibt als "Prototyp" bzw. "simuliert" gekennzeichnet und verwendet kein echtes Behörden-Branding.
- Wenn sich das Format von `localStorage`-Daten ändert, den Schlüssel in `src/store.jsx` hochzählen (z. B. `v2`), damit alte Browserstände nichts kaputt machen.

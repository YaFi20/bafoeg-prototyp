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

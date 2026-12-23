# public-bafoeg-app

Use-Case-App public (BAfoeG-Antrag (Verwaltung)): Prozess, Dienst, Oberflaeche
## Startgerüst der Plattform

Die Dozentin bzw. der Dozent hat ein lauffähiges Startgerüst ergänzt (nur ergänzt, euer README steht oben unverändert):
`main.go` (Go, Standardbibliothek, Startseite und `/healthz`), `Dockerfile` und `.forgejo/workflows/build.yaml`
(Bau und Push des Images bei jedem Push auf `main`, Ergebnis: Image und Digest im Lauf-Log).
Ausgerollt wird aus `deploy/dev` im Repo `public-prozesswerkstatt-infra`; die Seite erscheint unter https://app.public.bpm.ai.tha.de.
Hier baut ihr weiter; Anleitung: https://start.bpm.ai.tha.de (Abschnitt Bauen und Ausrollen).

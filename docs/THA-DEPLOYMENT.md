# Prototyp auf der THA-Plattform

Anleitung der Lehrkraft: https://start.bpm.ai.tha.de/agenten.md. Startgerüst und Hinweise: README im Repo `public/public-bafoeg-app`.

## So ist es gedacht

- https://app.public.bpm.ai.tha.de zeigt die Prozesswerkstatt der Plattform. **Die ersetzen wir nicht.**
- `/api/bafoeg/**` reicht die Plattform an unser Backend (dieses Repo) weiter.
- Unser Klick-Prototyp steckt im Backend und liegt unter https://app.public.bpm.ai.tha.de/api/bafoeg/app/
- Vercel bleibt online, bis das läuft.

Im Infra-Repo ist die Route `/api/bafoeg/**` an `bafoeg-service` eingetragen. **Noch nicht getestet:** ob der BFF ganze Seiten (HTML, JS, CSS) unverändert durchlässt.

## Lokal testen

```bash
npm ci && npm run build:tha && go run .
```

Dann http://localhost:8080/api/bafoeg/app/ öffnen. 

**Wichtig:** Der THA-Build scheiterte an `npm ci` (vermutlich kein Zugriff auf npm). Deshalb ist die gebaute Oberfläche in `webdist/` eingecheckt. Nach jeder Änderung an `src/` erst `npm run build:tha` ausführen und `webdist/` mitcommitten, sonst zeigt die THA-Seite den alten Stand. Bei Konflikten in `webdist/` einfach neu bauen.

## Neue Version ausrollen

1. Branch nach Forgejo pushen, Pull Request nach `main`. Kein direkter Push auf `main`, kein Force-Push.
2. Der Merge startet den Workflow (Reiter „Actions“). Im Log stehen `image:` und `digest:`.
3. Im Repo `public/public-prozesswerkstatt-infra` in `deploy/dev/service.yaml` beim Deployment `bafoeg-service` zwei Zeilen ändern: `image:` (Form `...:<tag>@<digest>`) und `APP_VERSION` (der Tag). **Sonst nichts ändern:** `app.yaml` ist die Oberfläche der Plattform, und was aus `deploy/dev` verschwindet, wird auch im Cluster gelöscht.
4. Nach etwa 2 Minuten prüfen: Prozesswerkstatt lädt noch, `/api/bafoeg/info` antwortet, `/api/bafoeg/app/` zeigt den Prototyp.

Token nie in den Chat, in Dateien oder in die Remote-Adresse schreiben.

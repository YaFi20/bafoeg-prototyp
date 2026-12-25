# Prototyp auf der THA-Plattform

Anleitung der Lehrkraft: https://start.bpm.ai.tha.de/agenten.md. Startgerüst und Hinweise: README im Repo `public/public-bafoeg-app`.

## So ist es gedacht

- https://app.public.bpm.ai.tha.de zeigt die Prozesswerkstatt der Plattform. **Die ersetzen wir nicht.**
- `/api/bafoeg/**` reicht die Plattform an unser Backend (dieses Repo) weiter.
- Unser Klick-Prototyp steckt im Backend und liegt unter https://app.public.bpm.ai.tha.de/api/bafoeg/app/
- Vercel bleibt online, bis das läuft.

**Noch nicht bestätigt:** ob die Plattform unter `/api/bafoeg/` auch ganze Seiten (HTML, JS, CSS) durchlässt. Das zeigt der erste Versuch oder die Antwort der Lehrkraft.

## Lokal testen

```bash
npm ci && npm run build:tha && go run .
```

Dann http://localhost:8080/api/bafoeg/app/ öffnen. 

**Wichtig:** Der THA-Build scheiterte an `npm ci` (vermutlich kein Zugriff auf npm). Deshalb ist die gebaute Oberfläche in `webdist/` eingecheckt. Nach jeder Änderung an `src/` erst `npm run build:tha` ausführen und `webdist/` mitcommitten, sonst zeigt die THA-Seite den alten Stand. Bei Konflikten in `webdist/` einfach neu bauen.

## Neue Version ausrollen

1. Branch nach Forgejo pushen, Pull Request nach `main`. Kein direkter Push auf `main`, kein Force-Push.
2. Der Merge startet den Workflow (Reiter „Actions“). Im Log stehen `image:` und `digest:`.
3. Beides im Repo `public/public-prozesswerkstatt-infra` unter `deploy/dev` eintragen. README nennt dafür `service.yaml`, der Workflow `deployment.yaml`: nachsehen, wo das Image von `public-bafoeg-app` steht. **Nur diese Zeile ändern.** Was aus `deploy/dev` verschwindet, löscht die Plattform auch im Cluster.
4. Nach etwa 2 Minuten prüfen: Prozesswerkstatt lädt noch, `/api/bafoeg/info` antwortet, `/api/bafoeg/app/` zeigt den Prototyp.

Token nie in den Chat, in Dateien oder in die Remote-Adresse schreiben.

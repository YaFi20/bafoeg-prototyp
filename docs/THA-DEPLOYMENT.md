# Umzug auf die THA-Plattform

> **STOPP, noch nicht ausrollen (Stand 25.12.2026).** Im Repo `public-bafoeg-app` liegt ein Startgerüst der Lehrkraft. Danach liefert die Plattform die Oberfläche unter app.public.bpm.ai.tha.de selbst, und das Repo enthält nur das Backend unter `/api/bafoeg/**`. Die Dateien in `deploy/tha/` könnten diese Oberfläche ersetzen. Erst `deploy/dev` im Infra-Repo ansehen und den Weg klären, dann diese Anleitung anpassen.

Anleitung der Lehrkraft: https://start.bpm.ai.tha.de/agenten.md (bei Widersprüchen gilt sie).
Ziel: https://app.public.bpm.ai.tha.de. Vercel bleibt online, bis das läuft.

Regeln: Token nie in den Chat, in Dateien oder in die Remote-Adresse schreiben. Bei Fehlern nicht raten, sondern Adresse und Meldung zeigen.

## 1. Repo und Token

- Das App-Repo gibt es schon: https://repository.bpm.ai.tha.de/public/public-bafoeg-app
- Token erzeugt ein Mensch im Browser: https://repository.bpm.ai.tha.de/user/settings/applications/tokens/new, Lesen und Schreiben für „repository“.

## 2. Code übernehmen

Das Repo kann schon Inhalt haben. Deshalb **zuerst ansehen, nichts überschreiben, kein Force-Push**.

```bash
git clone https://github.com/YaFi20/bafoeg-prototyp.git
cd bafoeg-prototyp
git checkout feature/tha-deployment
git remote add tha https://repository.bpm.ai.tha.de/public/public-bafoeg-app.git
git fetch tha
git branch -r --list 'tha/*'
git ls-tree -r --name-only tha/main
```

Git fragt nach Benutzername und Passwort, das Passwort ist das Token.

- **Repo ist leer** (kein `tha/main`): `git push tha feature/tha-deployment:main`
- **Repo hat Inhalt:** Dateien mit unseren vergleichen, vor allem `Dockerfile`, `.forgejo/workflows/` und README. Vorgaben der Lehrkraft (Workflow, Runner, Image-Name) haben Vorrang vor unseren Dateien. Dann auf einem eigenen Branch zusammenführen und per Pull Request nach `main`:

```bash
git checkout -b feature/prototyp-umzug tha/main
git merge --allow-unrelated-histories --no-commit feature/tha-deployment
# Konflikte lösen, npm run build prüfen, committen
git push -u tha feature/prototyp-umzug
```

Sobald der Stand auf `main` ist, startet der Workflow (Reiter „Actions“). Die letzte Logzeile nennt das Image mit Tag und Digest.

## 3. Ausrollen

1. `public/public-prozesswerkstatt-infra` klonen und **zuerst ansehen, was in `deploy/dev` liegt**. Was dort verschwindet, löscht die Plattform auch im Cluster.
2. `deployment.yaml` und `service.yaml` aus `deploy/tha/` übernehmen und das Image aus dem Log eintragen.
3. Gibt es schon eine `kustomization.yaml`, nur die beiden Einträge unter `resources` ergänzen, nicht überschreiben. Sonst die aus `deploy/tha/` nehmen.
4. Auf `main` pushen. Der Abgleich läuft alle 2 Minuten.

## 4. Prüfen

- https://app.public.bpm.ai.tha.de/healthz meldet `ok`
- Startseite lädt, ein Antrag lässt sich bis zum Bescheid durchklicken

## Neue Version

Push auf `main` in Forgejo, neues Image aus dem Log in `deployment.yaml` im Infra-Repo eintragen, pushen.

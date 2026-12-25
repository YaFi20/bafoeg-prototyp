# Umzug auf die THA-Plattform

Anleitung der Lehrkraft: https://start.bpm.ai.tha.de/agenten.md (bei Widersprüchen gilt sie).
Ziel: https://app.public.bpm.ai.tha.de. Vercel bleibt online, bis das läuft.

Regeln: Token nie in den Chat, in Dateien oder in die Remote-Adresse schreiben. Bei Fehlern nicht raten, sondern Adresse und Meldung zeigen.

## 1. Repo und Token (macht ein Mensch im Browser)

1. In Forgejo in der Organisation `public` ein **leeres** Repo `bafoeg-prototyp` anlegen, ohne README. Bei anderem Namen den Clone-Befehl in `.forgejo/workflows/build.yaml` anpassen.
2. Token erzeugen: https://repository.bpm.ai.tha.de/user/settings/applications/tokens/new, Lesen und Schreiben für „repository“.

## 2. Code pushen

```bash
git clone https://github.com/YaFi20/bafoeg-prototyp.git
cd bafoeg-prototyp
git checkout feature/tha-deployment
git remote add tha https://repository.bpm.ai.tha.de/public/bafoeg-prototyp.git
git push tha feature/tha-deployment:main
```

Git fragt nach Benutzername und Passwort, das Passwort ist das Token. Dieser erste Push füllt das leere Repo. Danach gilt auch dort die Branch-Regel aus `AGENTS.md`.

Der Push startet den Workflow (Reiter „Actions“). Die letzte Logzeile nennt das Image mit Tag und Digest.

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

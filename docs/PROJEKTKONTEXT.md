# Projektkontext: BAföG-Klickprototyp

Diese Datei gibt Agenten und neuen Mitarbeitenden den Hintergrund. Die Regeln zur Zusammenarbeit stehen in `AGENTS.md`.

## Pitch

Wer BAföG beantragt, weiß oft nicht, ob sich der Antrag lohnt, welche Unterlagen fehlen und was der Bescheid bedeutet. Das Amt fordert Unterlagen nach, und der Antrag bleibt liegen. Der Prototyp zeigt einen digitalen Antragsweg, der genau diese Stellen entschärft:

- **Vorher klären:** Der Förderchecker gibt in fünf Fragen eine grobe Einschätzung und nennt die nötigen Unterlagen.
- **Unterwegs begleiten:** Ein Antrag in fünf Schritten mit Prüfung der Eingaben, klarer Statusanzeige und einem Assistenten, der den Stand des Antrags kennt.
- **Nachforderungen lösbar machen:** Fehlt eine Unterlage, bekommt man eine Frist und zwei Wege: nachreichen oder melden, dass ein Elternteil nicht mitwirkt (führt zur Prüfung der Vorausleistung).
- **Am Ende verständlich:** Der Bescheid kann in einfacher Sprache erklärt und vorgelesen werden.

Das Ganze ist ein Prototyp für die Vorlesung Business Process Modelling (THA Augsburg). Er soll den Prozess klickbar und erlebbar machen, nicht produktiv sein.

## Entscheidungen zum Umfang

- Der Prototyp ist **generisch**: Jede Person kann sich eintragen und selbst einen Antrag durchspielen. Die frühere Idee einer Prozesslandkarte im Stil einer Karten-App wurde bewusst verworfen.
- **Hauptfokus ist die Studierendenansicht.** Die Sachbearbeitung ist ein kleiner Ausblick, mit dem man den Fall weiterbearbeiten kann (Vollständigkeit prüfen, nachfordern, Nachweis akzeptieren, Vorausleistung, Bescheid).
- Der Look orientiert sich an den Masken aus der Präsentation (Seitenleiste, dunkelblaue Buttons). Es gibt kein echtes Behörden-Branding, das Logo "BP" ist fiktiv.

## Prozessfluss

1. (Optional) Förderchecker, dann Registrierung (simuliert).
2. Antrag in fünf Schritten: Persönliche Angaben, Ausbildungsdaten, Finanzielle Angaben, Unterlagen, Prüfen und Einreichen.
3. Einreichen: Status `Eingereicht`, Antragsnummer, Nachricht.
4. Sachbearbeitung prüft die Vollständigkeit. Fehlt etwas: Nachforderung mit Pflichtgrund und Frist (14 Tage).
5. Studierende antworten mit Upload oder "Elternteil wirkt nicht mit" (mit kurzer Begründung).
6. Sachbearbeitung akzeptiert, prüft Vorausleistung oder fordert erneut nach.
7. Fachliche Prüfung, dann `Entscheidungsbereit`, dann Bescheid (Bewilligung mit simuliertem Betrag oder Ablehnung).

Statuswerte (aus dem Domänenmodell der Präsentation): Entwurf, Eingereicht, In Prüfung, Nachforderung offen, Entscheidungsbereit, Bewilligt, Abgelehnt, Zurückgezogen. Intern gibt es feinere Phasen (`entwurf`, `eingereicht`, `nachforderung`, `erneute_pruefung`, `fachlich`, `entscheidung`, `bescheid`, `zurueckgezogen`), die in `src/store.jsx` gesetzt werden.

## Was echt ist und was simuliert

| Bereich | Stand |
|---|---|
| Formulare und Validierung | echt (Pflichtfelder, Fehlermeldungen) |
| Statuslogik und Zeitstrahl | echt, regelbasiert |
| Daten | nur im Browser (localStorage), kein Backend |
| Uploads | nur der Dateiname wird gespeichert |
| Beträge und Förderchecker | **erfundene Beispielrechnung**, keine echte BAföG-Berechnung |
| Assistent (Chat) | regelbasierte Schlüsselwörter, keine echte KI |
| "KI-Erklärung" des Bescheids | vorformulierte Bausteine, keine echte KI |
| Sachbearbeitung | drei nicht anklickbare Beispielfälle plus der eigene Fall |

Neue Funktionen, die nach KI aussehen, bitte genauso kennzeichnen ("simuliert") und keine API-Schlüssel ins Frontend legen.

## Zum Vorführen

- **Beispieldaten einfügen** (im Antrag) füllt das Formular. Die Einkommenserklärung des Vaters fehlt dabei absichtlich, damit die Nachforderung ausgelöst wird.
- Die **Demo-Leiste** unten bietet: Wechsel zur Sachbearbeitung, "Förderchecker", "Direkt zum Bescheid" und "Zurücksetzen".
- Wer sich in seinem Browser schon einmal durchgeklickt hat, startet beim gespeicherten Stand. "Zurücksetzen" oder ein Inkognito-Fenster hilft.

## Ideen, die noch fehlen

- KI-Unterstützung für die Sachbearbeitung (Fallzusammenfassung, Auffälligkeiten, Entwurf für den Bescheid mit Begründung, Entscheidung bleibt beim Menschen).
- Dokumentenerkennung beim Upload (falscher Dokumenttyp wird gemeldet).
- Anklickbare Beispielfälle in der Fallübersicht.
- Mehrere Personas aus der Präsentation als Voreinstellung.

## Hinweise für Änderungen

- Texte auf Deutsch, Du-Form, kurze Sätze, keine Fachwörter ohne Erklärung.
- Bedienbarkeit beachten: Labels an Eingaben, Fehlermeldungen am Feld, Tastaturbedienung, auch mobil (unter 860 px Breite).
- Vor dem Pull Request lokal `npm run build` ausführen und den Ablauf einmal durchklicken: Checker, Registrierung, Antrag, Nachforderung, Bescheid.

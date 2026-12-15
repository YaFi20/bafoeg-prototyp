# Habt ihr alles für eure Prozess-App?

Übung aus Vorlesung 08 „Von der Prozessidee zum Prototyp“ (Folie 47). Prozess: **BAföG-Antrag**. Prototyp: https://bafoeg-prototyp.vercel.app

Stand der Checkliste (7 Punkte laut Folie):

| # | Punkt | Stand |
|---|---|---|
| 1 | Personas | Ziel und Endgerät ergänzt, Bearbeitung und Überwachung neu |
| 2 | Prozessmodell | im BPMN prüfen (siehe unten) |
| 3 | Masken | vorhanden im Prototyp |
| 4 | Systeme | hier aufgeschrieben |
| 5 | Daten | hier aufgeschrieben |
| 6 | User-Flow | hier aufgeschrieben, im Prototyp spielbar |
| 7 | Dashboard | im Prototyp unter „Sachbearbeitung → Dashboard“ |

## 1. Personas

Wer startet, wer bearbeitet, wer überwacht? Die Endgeräte von Jonas und Max sind Annahmen und in der Gruppe abzustimmen.

| Persona | Rolle | Ziel | Endgerät |
|---|---|---|---|
| Lena Müller, 19 | startet | Geld rechtzeitig zum Semesterstart | Handy |
| Jonas Becker, 22 | startet, hängt an Nachforderung | irgendeine Förderung, weniger Nebenjob | Laptop (Annahme) |
| Maximilian von Weißenfels, 20 | startet, wird abgelehnt | „mitnehmen, was geht“ | Desktop, der Steuerberater füllt aus (Annahme) |
| Sachbearbeitung (neu) | bearbeitet | Anträge korrekt und zügig entscheiden | Desktop |
| Teamleitung (neu) | überwacht | Bearbeitungszeiten und Rückstau im Griff | Desktop, Dashboard |

Die Sachbearbeitung und die Teamleitung sind neu und noch keine ausgearbeiteten Personas. Namen und Zitate sind der Gruppe überlassen.

## 2. Prozessmodell

- Happy Path: Antrag stellen, eingereicht, Vollständigkeit geprüft, fachliche Prüfung, Bescheid.
- Ausnahme: Unterlagen fehlen, Nachforderung, Antwort (Upload oder Elternteil wirkt nicht mit), erneute Prüfung, ggf. Vorausleistung.
- Im BPMN noch markieren (nicht geprüft, bitte nachsehen):
  - **User Tasks:** Antrag ausfüllen, Nachforderung beantworten, Vollständigkeit prüfen, Entscheidung treffen.
  - **Service Tasks:** Anspruch berechnen, Erklärung in einfacher Sprache erzeugen, Auszahlung anstoßen.
  - **Send Tasks:** Eingangsbestätigung, Nachforderung, Bescheid versenden.

## 3. Masken

| Maske | Persona | Im Prototyp |
|---|---|---|
| Förderchecker | alle Studierenden | 5 Fragen, Ergebnis mit Betragsspanne |
| Startformular | Studierende | Antrag in 5 Schritten |
| Aufgabenformular | Studierende | Nachforderung beantworten (Upload oder Mitwirkung verweigert) |
| Statusansicht | Studierende | „Mein Antrag“, Nachrichten, Dokumente |
| Bescheid | Studierende | mit Erklärung in einfacher Sprache |
| Fallübersicht, Antrag prüfen | Sachbearbeitung | Prüfen, Nachfordern, Bescheid freigeben |
| Dashboard | Teamleitung | 3 KPIs, Status-Verteilung |

## 4. Systeme

Welche Dienste ruft der Prozess auf? Im Prototyp ist alles simuliert.

| Dienst | Art | Wofür |
|---|---|---|
| Mail und Benachrichtigung | Send Task | Eingangsbestätigung, Nachforderung, Bescheid |
| Dokumentenablage | Service | Nachweise (Studienbescheinigung, Mietvertrag, Einkommenserklärungen) |
| Berechnung | Service | Richtwert für den Förderbetrag |
| KI-Erklärung | Service (KI) | bietet den Bescheid in einfacher Sprache |
| Chat-Assistent | Service (KI) | beantwortet Fragen zum Antrag |
| Auszahlung | Service (Zahlung) | nach Bewilligung |
| Postversand | extern | Nachweise des Vaters bei Jonas |

## 5. Daten

Domänenmodell:

| Objekt | Wichtige Attribute |
|---|---|
| Person (Antragsteller:in) | Name, Geburtsdatum, Staatsangehörigkeit, Kontakt |
| Studium | Hochschule, Studiengang, Fachsemester |
| Antrag | Nummer, Art (Erst- oder Folgeantrag), Semesterbeginn, Wohnform, Miete, Einkommen, Vermögen, Status, Eingangsdatum |
| Elternteil | Mutter, Vater, ob mitwirkend |
| Nachweis | Art, Status (fehlend, hochgeladen, akzeptiert), Datei |
| Nachforderung | Grund, Frist, Antwort |
| Bescheid | Ergebnis, Betrag, Begründung, Vorausleistung |

Status des Antrags: Entwurf, Eingereicht, In Prüfung, Nachforderung offen, Entscheidungsbereit, Bewilligt, Abgelehnt, Zurückgezogen.

**Was muss ins Startformular?** Nur, was der Prozess zum Starten braucht: Person, Studium, Antragsart, Wohnform, Einkommen, Vermögen und welche Eltern angegeben werden. Die Nachweise kommen danach, bei Fehlen über die Nachforderung. So wird der Start kurz und das Amt fordert nur nach, was wirklich fehlt.

## 6. User-Flow

Klickpfad pro Persona (starten, Status sehen, Aufgabe erledigen):

- **Lena (Idealfall):** Förderchecker, Registrierung, Antrag in 5 Schritten, einreichen, Status „Mein Antrag“, Bescheid, in einfacher Sprache erklären lassen.
- **Jonas (Nachforderung):** Antrag einreichen, Status sehen, Nachricht „Nachforderung“, Aufgabe: Nachweis hochladen oder Mitwirkung verweigert melden, Status sehen, Bescheid.
- **Maximilian (Ablehnung):** Förderchecker kann „unwahrscheinlich“ zeigen, trotzdem Antrag einreichen, Prüfung, Ablehnung mit Begründung.
- **Sachbearbeitung:** Fallübersicht, Antrag öffnen, Vollständigkeit prüfen, ggf. nachfordern, Nachweis akzeptieren, Prüfung abschließen, Bescheid freigeben.
- **Teamleitung:** Dashboard öffnen, KPIs ansehen.

## 7. Dashboard

| KPI | Frage | Wer schaut darauf | Datenbasis |
|---|---|---|---|
| Ø Durchlaufzeit | Wie lange von Eingang bis Bescheid? | Teamleitung | Eingangsdatum, Bescheiddatum |
| Nachforderungsquote | Wie oft fehlt etwas auf Anhieb? | Teamleitung, Prozessverantwortliche | Nachforderung je Antrag |
| Offene Anträge | Wie groß ist der Rückstau? | Teamleitung, Sachbearbeitung | Status des Antrags |

Die Zahlen im Prototyp sind Beispieldaten, die Zielwerte nur Beispiele.

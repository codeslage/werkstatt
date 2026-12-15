# 09 – Content-Pipeline (Building in Public): Zeitprotokoll

> Bezug: `tasks.md` (Spalte Ist), `retro.md` (Soll/Ist), Constitution Artikel XIV, `docs/prozess/sdd-ablauf.md` („Zeiterfassung“)

Methode:

- **Ab Stufe 1:** Jede Stufe und jede Task bekommt Zeilen, auch Specify, Plan, Analyze, Verify und Retro. In der Spalte „Was“ steht die Task (`T-xx`) oder der Name der Stufe (z. B. `Spec`, `Plan`, `Verify`, `Retro`).
- **Art:** `Arbeit` oder `Wartezeit`. Wartezeit auf den Inhaber (Antworten, Freigaben, Schritte 👤) zählt mit, so wie in einem echten Projekt, steht aber in **eigenen Zeilen**. Eine Zeile enthält nie beides: Die Wartezeit endet mit der ersten Ablesung der Systemuhr nach der Antwort, danach beginnt eine neue Zeile `Arbeit`.
- **Start und Ende** nach der Systemuhr (`date`), nicht geschätzt. Ende heißt: Test grün, Protokoll geschrieben bzw. Stufe abgeschlossen.
- **Pausen** zwischen Sitzungen zählen nicht: Eine Task oder Stufe kann mehrere Zeilen haben.
- **Parallele Tasks:** Die Zeit zählt nur einmal. Sie gehört der Task, an der die Sitzung gerade arbeitet; die Zeilen überlappen sich nicht.
- **Summen:** Unter der Tabelle stehen je Stufe bzw. Task Arbeit, Wartezeit und Gesamt.
- **Auswertung:** Das **Ist ist die Gesamtzeit** (Arbeit + Wartezeit), weil auch das Soll die Abstimmung enthält. Die Summe je Task wird auf Viertelstunden gerundet (mindestens 0,25 h) und in `tasks.md` als Ist eingetragen. Retro und eine spätere Abrechnung weisen Arbeit und Wartezeit zusätzlich getrennt aus; dafür zählen die genauen Minuten aus dieser Tabelle.

| Was     | Art       | Start            | Ende             | Dauer | Bemerkung                                                                                                                                                                                   |
| ------- | --------- | ---------------- | ---------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spec    | Arbeit    | 2026-11-25 18:53 | 2026-11-25 18:57 | 0:04  | Grundlagen gelesen, Entwurf `spec.md`, Protokoll, Prüfungen, Commit                                                                                                                         |
| Spec    | Arbeit    | 2026-11-25 18:57 | 2026-11-25 19:00 | 0:03  | Review-Agent, Befunde umgesetzt, Review abgelegt                                                                                                                                            |
| Spec    | Arbeit    | 2026-11-26 18:44 | 2026-11-26 19:27 | 0:43  | Antworten eingetragen, Abstimmung Formate, Rhythmus, Variante B, Agents, Spec neu gefasst; Wartezeit auf Antworten nicht getrennt abgelesen, als Arbeit gezählt (Ausnahme, Protokoll Nr. 9) |
| Spec    | Arbeit    | 2026-11-26 19:27 | 2026-11-26 19:31 | 0:04  | Review 2, Befunde umgesetzt, Review 1 im Wortlaut neu abgelegt                                                                                                                              |
| Spec    | Wartezeit | 2026-11-26 19:31 | 2026-11-26 19:33 | 0:02  | Freigabe der Spec; Ende = erste Ablesung nach der Antwort                                                                                                                                   |
| Spec    | Arbeit    | 2026-11-26 19:33 | 2026-11-26 19:33 | 0:00  | Freigabe eingetragen, Commit                                                                                                                                                                |
| Clarify | Arbeit    | 2026-12-04 16:53 | 2026-12-04 16:55 | 0:02  | `main` geholt, Konflikte gelöst, Lücken gesucht, Fragen gestellt                                                                                                                            |
| Clarify | Wartezeit | 2026-12-04 16:55 | 2026-12-04 17:05 | 0:10  | Antworten auf die Fragen 1–5; Ende = erste Ablesung nach der Antwort (Speichern der Notiz)                                                                                                  |
| Clarify | Arbeit    | 2026-12-04 17:05 | 2026-12-04 17:05 | 0:00  | Antworten eingetragen, Commit                                                                                                                                                               |
| Clarify | Wartezeit | 2026-12-04 17:05 | 2026-12-04 17:31 | 0:26  | Antworten auf Merge-Weg und übrige Fragen                                                                                                                                                   |
| Clarify | Arbeit    | 2026-12-04 17:31 | 2026-12-04 17:32 | 0:01  | Antworten eingetragen, AK-23, Commit; danach Pause bis 2026-12-05 (zählt nicht)                                                                                                             |
| Clarify | Arbeit    | 2026-12-05 13:41 | 2026-12-05 13:42 | 0:01  | Sprache eingetragen, Status Geklärt, Roadmap, Protokoll                                                                                                                                     |
| Clarify | Arbeit    | 2026-12-05 13:42 | 2026-12-05 13:47 | 0:05  | Commit, Review 3, Befunde umgesetzt, Review abgelegt                                                                                                                                        |
| Clarify | Wartezeit | 2026-12-05 13:47 | 2026-12-05 13:58 | 0:11  | Bestätigung zu Frage 20; Ende = erste Ablesung nach der Antwort                                                                                                                             |
| Clarify | Arbeit    | 2026-12-05 13:58 | 2026-12-05 14:00 | 0:02  | Bestätigung eingetragen, PR                                                                                                                                                                 |
| Plan    | Arbeit    | 2026-12-05 14:00 | 2026-12-05 14:05 | 0:05  | Plan, ADR 0016 und 0017, Protokoll, Commit                                                                                                                                                  |
| Plan    | Arbeit    | 2026-12-05 14:05 | 2026-12-05 14:13 | 0:08  | Review 4, Befunde umgesetzt, Commit                                                                                                                                                         |
| Plan    | Wartezeit | 2026-12-05 14:13 | 2026-12-05 15:29 | 1:16  | Freigabe des Plans; Ende = erste Ablesung nach der Antwort                                                                                                                                  |
| Plan    | Arbeit    | 2026-12-05 15:29 | 2026-12-05 15:31 | 0:02  | Abnahme ohne Prüfung des Merge-Kontos, AK-8, Freigabe eingetragen, Commit                                                                                                                   |
| Tasks   | Wartezeit | 2026-12-05 15:31 | 2026-12-05 15:48 | 0:17  | Go für die Tasks; Ende = erste Ablesung nach der Antwort                                                                                                                                    |
| Tasks   | Arbeit    | 2026-12-05 15:48 | 2026-12-05 15:49 | 0:01  | `tasks.md` mit 28 Tasks                                                                                                                                                                     |
| Analyze | Arbeit    | 2026-12-05 15:49 | 2026-12-05 15:50 | 0:01  | Abgleich AK ↔ Tasks, Lücken behoben, Roadmap-Soll, Protokoll, Commit                                                                                                                        |
| Analyze | Arbeit    | 2026-12-05 15:50 | 2026-12-05 15:53 | 0:03  | Review 5, Befunde umgesetzt, Commit                                                                                                                                                         |
| T-01    | Wartezeit | 2026-12-05 15:53 | 2026-12-05 15:57 | 0:04  | Go für die Umsetzung                                                                                                                                                                        |
| T-01    | Arbeit    | 2026-12-05 15:57 | 2026-12-05 16:02 | 0:05  | Regel, PR #101, Review 1, Befunde umgesetzt, Review abgelegt                                                                                                                                |
| T-01    | Arbeit    | 2026-12-05 16:02 | 2026-12-05 16:04 | 0:02  | Review 2, Befunde umgesetzt, PR-Text, Review abgelegt                                                                                                                                       |
| T-02    | Wartezeit | 2026-12-05 16:04 | 2026-12-05 16:06 | 0:02  | Antwort „parallel anfangen“; Ende = erste Ablesung danach                                                                                                                                   |
| T-02    | Arbeit    | 2026-12-05 16:06 | 2026-12-05 16:14 | 0:08  | Tests, Parser, Schema, CLI, PR #102, Review 1, Befunde umgesetzt                                                                                                                            |
| T-02    | Arbeit    | 2026-12-05 16:14 | 2026-12-05 16:17 | 0:03  | Review 2, Befunde umgesetzt, Review abgelegt                                                                                                                                                |
| T-03    | Arbeit    | 2026-12-05 16:17 | 2026-12-05 16:23 | 0:06  | Tests, `style.ts`, Review 1, Befunde umgesetzt, Review abgelegt                                                                                                                             |
| T-04    | Arbeit    | 2026-12-05 16:23 | 2026-12-05 16:45 | 0:22  | Tests, `numbers.ts`, `number-words.ts`, vier Reviews, Befunde umgesetzt, Reviews abgelegt, Annahme zu Frage 21                                                                              |
| T-01    | Arbeit    | 2026-12-05 18:58 | 2026-12-05 18:59 | 0:01  | Konflikt mit `main` nach Merge von #100 aufgelöst                                                                                                                                           |
| T-02    | Arbeit    | 2026-12-05 18:59 | 2026-12-05 19:00 | 0:01  | Konflikt mit `main` nach Merge von #100 aufgelöst                                                                                                                                           |
| T-02    | Arbeit    | 2026-12-07 12:33 | 2026-12-07 12:36 | 0:03  | Konflikt mit `main` aufgelöst, Changelog-Reihenfolge                                                                                                                                        |
| T-01    | Arbeit    | 2026-12-15 09:04 | 2026-12-15 09:06 | 0:02  | Konflikt mit `main` aufgelöst                                                                                                                                                               |
| T-05    | Arbeit    | 2026-12-15 09:49 | 2026-12-15 09:52 | 0:03  | Tests, `public.ts`, `leak.ts`                                                                                                                                                               |
| T-06    | Arbeit    | 2026-12-15 09:52 | 2026-12-15 09:55 | 0:03  | Tests, `conference.ts`, Interview-Pflicht und Aufhänger in `schema.ts`                                                                                                                      |
| T-05    | Arbeit    | 2026-12-15 09:55 | 2026-12-15 09:58 | 0:03  | Review-Befunde: doppelte Namen, Marker `gitleaks:allow`, Abbruch ohne Bericht, Testumgebung                                                                                                 |
| T-06    | Arbeit    | 2026-12-15 09:58 | 2026-12-15 10:00 | 0:02  | Review-Befunde: leere Interview-Liste, Doppeltes und Reihenfolge im Protokoll, Aufhänger, Rundenzahl in Tasks und Plan                                                                      |
| T-05    | Arbeit    | 2026-12-15 10:00 | 2026-12-15 10:03 | 0:03  | 2. Review: Namen ohne Groß-/Kleinschreibung, Sperrliste mit ''' bricht ohne Inhalt ab                                                                                                       |
| T-06    | Arbeit    | 2026-12-15 10:03 | 2026-12-15 10:04 | 0:01  | 2. Review: nichts außerhalb von Abschnitten, Varianten des internen Repos, NFC                                                                                                              |
| T-07    | Arbeit    | 2026-12-15 10:04 | 2026-12-15 10:05 | 0:01  | Tests und `schedule.ts` (Teil Planung); Testentwurf lief zwischen den Review-Korrekturen                                                                                                    |
| T-08    | Arbeit    | 2026-12-15 10:06 | 2026-12-15 10:07 | 0:01  | Tests, `diff.ts`, `content diff`                                                                                                                                                            |
| T-07    | Arbeit    | 2026-12-15 10:09 | 2026-12-15 10:10 | 0:01  | Review: zurückgezogener Post als Prüfling, Test für deutsche Zeit, Meldung                                                                                                                  |
| T-05    | Arbeit    | 2026-12-15 10:10 | 2026-12-15 10:11 | 0:01  | 3. Review: Steuerzeichen in der Sperrliste, NFC in der Leck-Prüfung, Meldung, Runbooks                                                                                                      |
| T-06    | Arbeit    | 2026-12-15 10:11 | 2026-12-15 10:12 | 0:01  | 3. Review: nur bekannte Felder im Konferenz-Protokoll                                                                                                                                       |
| T-08    | Arbeit    | 2026-12-15 10:12 | 2026-12-15 10:13 | 0:01  | Review: Fehler mit Datei, Rohwerte zum Abweichungsmaß                                                                                                                                       |
| T-09    | Arbeit    | 2026-12-15 10:07 | 2026-12-15 10:09 | 0:02  | Tests und `check.ts` (Entwurf)                                                                                                                                                              |
| T-09    | Arbeit    | 2026-12-15 10:13 | 2026-12-15 10:15 | 0:02  | CLI, Ablage-Prüfung, CI-Job, Ablage-README                                                                                                                                                  |
| T-08    | Arbeit    | 2026-12-15 10:17 | 2026-12-15 10:18 | 0:01  | Review T-05 bis T-08: Einzahl „Wort“, CHANGELOG, Hinweis für T-22                                                                                                                           |
| T-09    | Arbeit    | 2026-12-15 10:21 | 2026-12-15 10:24 | 0:03  | Review: nichts still übergehen (Protokoll bei kaputtem Post, Quellen, Sperrliste, Leck-Hinweis), Exit-Codes                                                                                 |
| T-09    | Arbeit    | 2026-12-15 10:26 | 2026-12-15 10:27 | 0:01  | 2. Review: Kommentar, Symlink in der Ablage                                                                                                                                                 |
| T-10    | Arbeit    | 2026-12-15 11:23 | 2026-12-15 11:27 | 0:04  | LinkedIn-Doku geprüft (Suche, offizieller Client), Runbook-Entwurf, Plan ergänzt                                                                                                            |
| T-11    | Arbeit    | 2026-12-15 15:16 | 2026-12-15 15:19 | 0:03  | Fälligkeit, 24-h-Grenze, Abnahme aus `main`, Abdeckung des Abendfensters                                                                                                                    |
| T-12    | Arbeit    | 2026-12-15 15:19 | 2026-12-15 15:20 | 0:01  | Zustands-Branch: lesen, schreiben ohne Force, Wettlauf, Übergänge, Schema                                                                                                                   |
| T-13    | Arbeit    | 2026-12-15 15:20 | 2026-12-15 15:21 | 0:01  | LinkedIn-Client: Anfrage, Einteilung der Antworten, Maskieren, Autor-Kennung                                                                                                                |
| T-14    | Arbeit    | 2026-12-15 15:21 | 2026-12-15 15:26 | 0:05  | `content publish`: Ablauf 1–8, CLI; Review T-10/T-11 abgelegt und Befunde behoben (flacher Clone, Pfade, Quellen im Runbook, P6)                                                            |
| T-15    | Arbeit    | 2026-12-15 15:26 | 2026-12-15 15:28 | 0:02  | `content remind`: Tage in deutscher Zeit, abgelaufen, fehlende Variable; CLI-Verteilung vereinfacht                                                                                         |
| T-16    | Arbeit    | 2026-12-15 15:28 | 2026-12-15 15:29 | 0:01  | Runbook: Werte, App anlegen, Zugang erzeugen und eintragen, `in-arbeit` klären; CHANGELOG                                                                                                   |
| T-14    | Arbeit    | 2026-12-15 15:31 | 2026-12-15 15:36 | 0:05  | Review T-12 bis T-14: Fehler je Post, fehlgeschlagen → verworfen, `am` als Zeit, Autor-Kennung vorab, CLI mit echtem Repo, Kennung von LinkedIn; P7                                         |
| T-15    | Arbeit    | 2026-12-15 15:37 | 2026-12-15 15:42 | 0:05  | Review T-15/T-16: Monat 13 und Tag 32, Test für leere Sperrliste, Runbook (`switch -C`, Zugang fehlt), Kommentar, PR-Nummern im CHANGELOG                                                   |
| T-15    | Wartezeit | 2026-12-15 15:43 | 2026-12-15 15:51 | 0:08  | Antwort des Inhabers zu P6 und P7                                                                                                                                                           |
| T-15    | Arbeit    | 2026-12-15 15:51 | 2026-12-15 15:56 | 0:05  | P6 (Alter der API-Version in `content remind`) und P7 (`verschoben`, Nachholen zur Uhrzeit) umgesetzt                                                                                       |
| T-14    | Arbeit    | 2026-12-15 15:58 | 2026-12-15 16:02 | 0:04  | Review P6/P7: `verschoben` bleibt am selben Tag liegen, Test der Version unabhängig vom Datum, Doku                                                                                         |

## Summen

| Was     | Arbeit | Wartezeit | Gesamt |
| ------- | ------ | --------- | ------ |
| Spec    | 0:54   | 0:02      | 0:56   |
| Clarify | 0:11   | 0:47      | 0:58   |
| Plan    | 0:15   | 1:16      | 1:31   |
| Tasks   | 0:01   | 0:17      | 0:18   |
| Analyze | 0:04   | 0:00      | 0:04   |
| T-01    | 0:10   | 0:04      | 0:14   |
| T-02    | 0:15   | 0:02      | 0:17   |
| T-03    | 0:06   | 0:00      | 0:06   |
| T-04    | 0:22   | 0:00      | 0:22   |
| T-05    | 0:10   | 0:00      | 0:10   |
| T-06    | 0:07   | 0:00      | 0:07   |
| T-07    | 0:02   | 0:00      | 0:02   |
| T-08    | 0:03   | 0:00      | 0:03   |
| T-09    | 0:08   | 0:00      | 0:08   |
| T-10    | 0:04   | 0:00      | 0:04   |
| T-11    | 0:03   | 0:00      | 0:03   |
| T-12    | 0:01   | 0:00      | 0:01   |
| T-13    | 0:01   | 0:00      | 0:01   |
| T-14    | 0:14   | 0:00      | 0:14   |
| T-15    | 0:12   | 0:08      | 0:20   |
| T-16    | 0:01   | 0:00      | 0:01   |

## Review: codeslage/werkstatt#125 (feature/docs-internal-6b, 40bbdf4) · Vorhaben 05-projekt-plattform · Tasks T-32, T-34 (PR-6b) · Nachreview

Ergebnis: ✅ mergebar. Es ist kein 🔴 mehr offen. Die CI auf 40bbdf4 lief zum Zeitpunkt des Reviews noch, alle Jobs standen auf „pending“. Gemergt werden darf erst, wenn `ci-ok` grün ist.

### Stand der Befunde aus dem ersten Review

| # | Grad | Stand | Beleg |
|---|---|---|---|
| 1 | 🔴 | behoben | `zeiten.md:124-126`: Die Zeilen enden um 16:55, 16:59 und 17:01. Die Commits 3d6e5b0 (16:55:47) und 40bbdf4 (17:01:06) passen dazu, und `date` zeigte beim Review 17:01:26. Keine Endzeit liegt in der Zukunft. Ich habe die Summe nachgerechnet: Arbeit 0:16+0:05+0:23+0:07+0:02 = 0:53, Wartezeit 17:32+0:04+0:04+0:04 = 17:44, zusammen 18:37. Das stimmt mit `zeiten.md:142` überein. |
| 2 | 🟡 | behoben | `tasks.md:79-85`: Jedes Ist steht jetzt auf 0,25 und hält damit die Viertelstunden-Regel mit dem Mindestwert ein. Ob das Ist künftig auch die Wartezeit enthalten soll, ist bewusst an die Retro übergeben. Das ist für diesen PR in Ordnung. |
| 3 | 🟡 | behoben | Die Probe steht jetzt als eigene Task T-34b (⬜, AK-24) in `tasks.md:84`. T-34 umfasst nur noch die Anmeldung und das Runbook. Protokoll Punkt 8 nennt T-34b, und AK-24 ist für Stufe 7 ausdrücklich als „teilweise belegt“ geführt. Die Probe kann also nicht mehr unbemerkt wegfallen. |
| 4 | 🟡 | behoben | Protokoll Punkt 8 belegt jetzt, dass `/cwk-status/` nach der Anmeldung zu sehen ist: Titel, das Datum „Zuletzt geändert“, die Tabelle mit sechs Repos und die Stelle in der Seitenleiste. T-32 steht damit zu Recht auf ✅. Ich habe Datum und Tabelle nicht selbst gesehen. Der Beleg ist die Aussage des Inhabers im Protokoll, und das genügt für einen manuellen Test. |
| 5 | 🟡 | behoben | `platform-setup.md:75` und `access.tf:5-7` nennen beide Anmeldemethoden und dazu, dass auf jedem Weg nur die Mail-Liste zählt. Das Protokoll (Punkt 9) ist angeglichen. |
| 6 | ⚪ | behoben | `platform-workflows.test.ts:77` nennt jetzt „AK-10, AK-11“, wie `tasks.md:81`. |
| 7 | ⚪ | behoben | Der Nachreview-Vermerk steht in `PR-6-platform.md:39`. |
| 8 | ⚪ | behoben | `CHANGELOG.md:13` nennt #123 und #125. |

### Neue Befunde

| # | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
|---|---|---|---|---|---|
| 1 | ⚪ | `docs/runbooks/docs-portal.md:68` (auch der Stand-Kopf in `:3`) | Schritt 7 des Runbooks spricht von der „Probe aus T-34“ und sagt am Ende, damit sei AK-24 vollständig belegt. Die Probe ist aber jetzt T-34b, und T-34 steht auf ✅. Dass T-34b danach auf ✅ gesetzt wird, steht nicht im Runbook. | Wer bei der ersten echten Freischaltung dem Runbook folgt, ergänzt zwar das Protokoll, findet aber T-34 schon erledigt. T-34b bleibt dann leicht auf ⬜ stehen, obwohl die Probe gemacht ist. Abhilfe: im Runbook „T-34b“ schreiben und „T-34b in `tasks.md` auf ✅ setzen“ ergänzen. Das kann auch in einem späteren PR passieren. | XII |

Zur Form von T-34b: In der Spalte Soll steht „s. T-34“. Bisher stand dieser Verweis immer in der Spalte Ist (z. B. T-01 bis T-05), hier steht er zum ersten Mal im Soll. Die Summe Soll für Schritt 6 (5,75 h) ändert sich dadurch nicht, und der Spec-Check läuft grün. Das ist kein Befund.

### Checkliste

| # | Prüfpunkt | ✅/❌/– | Anmerkung |
|---|---|---|---|
| 1 | Auftrag | ✅ | Seit dem ersten Review kamen nur die Umsetzung der Befunde und der Nachweis für T-32 dazu. T-34b ist eine Folge von Befund 3 und kein neuer Umfang. |
| 2 | Korrektheit | ✅ | Code und Workflow sind seit e3b9b46 unverändert, nur ein Kommentar in `access.tf` und im Test wurde angepasst. Was im ersten Review geprüft wurde, gilt weiter. |
| 3 | Tests | ✅ | Ich habe `platform-workflows.test.ts` lokal mit Token ausgeführt: 12 von 13 Tests grün. Rot ist nur der bekannte Fall „status.yml im letzten echten Lauf grün“, der nicht zu diesem PR gehört. Die manuellen Nachweise für T-32 und T-34 stehen im Protokoll, und die offene Probe ist als T-34b nachverfolgbar. Kein Test wurde abgeschwächt. |
| 4 | Eingaben | – | keine neuen Eingaben |
| 5 | Sicherheit | ✅ | keine Secrets, Mail-Adressen oder IDs im Diff. Die zweite Anmeldemethode ist dokumentiert und öffnet keinen zusätzlichen Zugang. |
| 6 | Datenschutz | ✅ | Im Protokoll steht keine Adresse, nur „seine Adresse“. |
| 7 | Mensch im Loop | – | keine KI-Ausgaben |
| 8 | Zerstörerisches | – | nichts |
| 9 | Code-Qualität | ✅ | Kommentare entsprechen dem echten Stand. Lint ist lokal grün. |
| 10 | Abhängigkeiten | – | keine neuen |
| 11 | Fehler | ✅ | unverändert gegenüber dem ersten Review |
| 12 | Doku | ✅ | Protokoll, Tasks, Zeiten, Runbook `platform-setup.md` und CHANGELOG sind nachgezogen. Der Verweis auf T-34 im Runbook `docs-portal.md` ist offen, siehe neuer Befund 1 (⚪). |

Lokal ausgeführt auf 40bbdf4: Spec-Check, Format (Prettier), Rechtschreibung (0 Funde in 320 Dateien) und ESLint, alle grün. Die CI auf GitHub war beim Review noch nicht fertig.

### Zusammenfassung für den Inhaber

Alle Punkte aus dem ersten Review sind erledigt. Die Zeiterfassung passt jetzt zu den tatsächlichen Uhrzeiten, die CWK-Übersicht ist nach Ihrem Blick darauf belegt, und die vertagte Probe mit einer Test-Adresse steht als eigene offene Aufgabe in der Liste. Sie kann also nicht mehr vergessen werden. Neu ist nur eine Kleinigkeit: Das Runbook spricht bei dieser Probe noch von der alten Aufgabennummer und sagt nicht, dass die neue Aufgabe danach abgehakt wird. Das lässt sich jederzeit nachziehen. Das Risiko für den Betrieb ist gering. Vor dem Merge sollte die noch laufende CI grün werden. Ausprobieren müssen Sie nichts mehr.

---

### Nachtrag zur Umsetzung

- **Neuer Befund 1 (⚪):** umgesetzt. Runbook `docs-portal.md` (Schritt 7 und Stand-Kopf) nennt T-34b und dass T-34b danach in `tasks.md` auf ✅ gesetzt wird.

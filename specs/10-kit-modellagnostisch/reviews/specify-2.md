## Review: PR #127, feature/cwk-modellagnostisch · Vorhaben 10-kit-modellagnostisch · Stufe 1 Specify, 2. Durchlauf (keine Tasks)

Ergebnis: ✅ mergebar (keine offenen 🔴; drei 🟡 sollten vor dem Merge behoben oder begründet zurückgestellt werden)

Prüfumfang: `git diff origin/main...HEAD` (Basis 7eee3e3), vier Commits, fünf Dateien. Neu seit dem ersten Durchlauf ist Commit 7cae235: R7, AK-22, AK-23, G4, Frage 15, die neue User Story in `spec.md` sowie in `specs/03-roadmap.md` der Stand, die Reihenfolge und der Abschnitt „Vorhaben Kit modellagnostisch“. Die vier Befunde aus dem ersten Durchlauf sind laut Nachtrag umgesetzt, und das habe ich nachgeprüft. AK-1 bis AK-23 bilden eine einzige Tabelle, `zeiten.md` hat Ende und Dauer, Frage 14 ist da und AK-15 ist umformuliert.

### Befunde
| # | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
|---|---|---|---|---|---|
| 1 | 🟡 | specs/10-kit-modellagnostisch/zeiten.md:9, 15 | Die Zeiterfassung endet um 08:33. Die Arbeit aus Commit 7cae235 (12:45: R7, AK-22, AK-23, G4, Frage 15, Roadmap) hat keine Zeile. Nach `spec.md:28` kam G4 in einer späteren Nachricht des Inhabers. Ob dabei Wartezeit entstand, ist nirgends festgehalten. | Wird so gemergt, ist das Ist von Stufe 1 auf `main` zu niedrig (0:07), obwohl die Spec danach noch wesentlich erweitert wurde. `sdd-ablauf.md:27` verlangt, dass jede Stufe ihre Zeit nach der Systemuhr einträgt. Abhilfe: eine weitere Zeile „Spec (Nachtrag R7/G4)“ mit Start und Ende, dazu die Summen anpassen. | XIV |
| 2 | 🟡 | specs/10-kit-modellagnostisch/spec.md:90, 152 gegen 133–134 | „Nicht im Umfang“ (Z. 90) und der Constitution-Check XI (Z. 152) sagen: „der Einstieg wählt und startet nur“. AK-22 und AK-23 verlangen vom Einstieg aber mehr. Er muss die Aufgabenliste lesen und die Bestätigung durch den Inhaber prüfen. Er muss eine laufende Task anhalten, wenn sie eine Rückfrage hätte oder das Abo ausgeschöpft ist. Danach müssen „Status und Grund“ in der Aufgabenliste stehen. | Ist das Abo ausgeschöpft, kann das Werkzeug des Anbieters nichts mehr in `tasks.md` schreiben. Das muss also der Einstieg tun, und damit überwacht und schreibt er, statt nur zu wählen und zu starten. Der Plan kann dann AK-23 und die Abgrenzung in Z. 90 nicht beide wörtlich erfüllen, und spätestens Analyze (Stufe 5) meldet einen Widerspruch. Abhilfe: Z. 90 und Z. 152 so fassen, dass auch Aufgaben wie Starten, Überwachen und Status-Schreiben erlaubt sind, aber keine eigene Schleife mit Werkzeugaufrufen. | XI, XV |
| 3 | 🟡 | specs/10-kit-modellagnostisch/spec.md:81, 98, 133–134, 150 | R7 nennt Bedingungen dafür, dass eine Task ohne Aufsicht laufen darf: ein klares AK, ein automatischer Test und keine Schritte des Inhabers. Die User Story in Z. 98 fordert solche Läufe. Kein AK legt aber fest, wer eine Task als „ohne Aufsicht“ freigibt und dass das nur bei erfüllten Bedingungen geht. AK-22 verlangt die Bestätigung durch den Inhaber nur für die Zuordnung zum Modell, AK-23 deckt nur das Anhalten ab (fehlender Test, Rückfrage, Abo). Den Fall „Schritt des Inhabers“ deckt kein AK ab. Der Constitution-Check IX (Z. 150) erwähnt den Betrieb ohne Aufsicht nicht. | Eine Task mit einem Schritt des Inhabers (z. B. OAuth-Client anlegen) und mit vorhandenem Test könnte ohne Aufsicht starten. Kein AK verbietet das, und kein Test würde es aufdecken. Abhilfe: ein AK „Eine Task läuft nur ohne Aufsicht, wenn der Inhaber das für diese Task bestätigt hat und die Bedingungen aus R7 erfüllt sind; sonst verweigert der Einstieg den Start“ sowie eine Ergänzung bei IX. | II, IX |
| 4 | ⚪ | specs/10-kit-modellagnostisch/spec.md:35 gegen specs/03-roadmap.md:21, 169 | G4 steht unter „Vorgaben des Inhabers (gesetzt)“, enthält aber eine noch nicht bestätigte Annahme („erst nach Phase B“). Die Roadmap sagt dagegen weicher „nachrangig zu Phase B“. | Wer nur die Roadmap liest, kann Clarify neben Phase B beginnen, was der Annahme in Frage 15 widerspricht. Vorschlag: In G4 nur das Gesetzte stehen lassen („Phase B ist wichtiger“), die Annahme nur in Frage 15 führen und in der Roadmap „Annahme: erst nach Phase B (Frage 15)“ schreiben. | IV |
| 5 | ⚪ | specs/10-kit-modellagnostisch/spec.md:50, 133 | Nach AK-22 steht das Modell je Task in der Aufgabenliste. Die Vorlage `specs/_vorlagen/tasks.md` wird verteilt, ist aber in der Bestandsaufnahme (B8) nur wegen „Soll schätzt Claude“ aufgeführt, nicht als Stelle, die eine Spalte für das Modell braucht. Offen ist auch, was bei Klasse K gilt (keine `tasks.md`). | Der Plan übersieht womöglich die Anpassung der Vorlage und des Syncs, und für `/change` bleibt unklar, ob AK-22 gilt. Vorschlag: B8 ergänzen und den Geltungsbereich von AK-22 nennen (nur Vorhaben, Klasse V). | XII |
| 6 | ⚪ | specs/03-roadmap.md:27–42 | Der neue Abschnitt „Vorhaben Kit modellagnostisch“ hat keine Zeile in der Soll/Ist-Tabelle. Quiz-Plattform und 2.5 haben eine. | Beim Start nach der Freigabe der Spec fehlt die Zeile, in die Start und Ist gehören. Das ist nur ein Hinweis, weil die Zeile nach `CLAUDE.md` erst beim Phasenstart Pflicht ist. Sie lässt sich aber jetzt schon mit „nach dem Plan“ anlegen. | XIV |

### Checkliste
| # | Prüfpunkt | ✅/❌/– | Anmerkung |
|---|---|---|---|
| 1 | Auftrag | ✅ | Nur Stufe 1: Spec, Zeiten, Review-Datei, Wörter für cspell und der Roadmap-Eintrag (Pflege nach `CLAUDE.md`). Kein Plan und kein Code. Alle neuen Inhalte gehen auf Vorgaben des Inhabers zurück (G1–G4). |
| 2 | Korrektheit | ✅ | Der Widerspruch zwischen der Abgrenzung und AK-22/AK-23 sowie die fehlende Regel für den Betrieb ohne Aufsicht stehen in den Befunden 2 und 3. AK-1 bis AK-23 sind eine durchgehende Tabelle. Die Fragen 1–15 sind lückenlos nummeriert. |
| 3 | Tests | ✅ | Jedes AK, auch AK-22 und AK-23, hat eine Testart. `pnpm spec-check`, `prettier --check .` und cspell auf den geänderten Dateien sind grün. |
| 4 | Eingaben | – | Kein Code. AK-8 lehnt eine ungültige Review-Ausgabe ab. |
| 5 | Sicherheit | ✅ | Keine Secrets, Hostnamen oder Kontaktdaten. AK-13 bleibt unverändert. |
| 6 | Datenschutz | ✅ | AK-10 gilt unverändert. Zu Astra 6.3 ist noch alles offen (Frage 11 ist blockierend). |
| 7 | Mensch im Loop | ✅ | Gates und Abnahme bleiben beim Inhaber (R7), „vollautomatisch“ ist ausdrücklich ausgeschlossen. Die Lücke bei der Freigabe für den Betrieb ohne Aufsicht steht in Befund 3. |
| 8 | Zerstörerisches | – | Nicht betroffen. |
| 9 | Code-Qualität | – | Kein Code. Die neuen Einträge in `project-words.txt` werden alle verwendet. |
| 10 | Abhängigkeiten | – | Keine neuen Pakete. |
| 11 | Fehler | ✅ | AK-21 und AK-23: kein stiller Wechsel, sichtbares Anhalten mit Grund. |
| 12 | Doku | ✅ | Die Roadmap ist im selben PR angepasst (Stand, Reihenfolge, Abschnitt), ebenso der Stand-Kopf der Spec. Zeiten: siehe Befund 1. |

### Zusammenfassung für den Inhaber
Die Spec ist um deine neuen Vorgaben ergänzt. Die Aufgabenliste eines Vorhabens wird zum Verteiler: Jede Aufgabe bekommt ein Modell, das du bestätigst, und geeignete Aufgaben sollen später ohne Aufsicht laufen können. Außerdem ist festgehalten, dass Phase B Vorrang hat, und das Vorhaben steht jetzt in der Roadmap. Code wird nicht geändert, das Risiko ist gering. Vor dem Merge sollten drei Dinge geklärt werden. Die Zeit für den Nachtrag von heute Mittag fehlt im Zeitprotokoll. Die Spec sagt an einer Stelle, der Einstieg „wählt und startet nur“, verlangt aber an anderer Stelle, dass er Aufgaben anhält und deren Status einträgt. Und es fehlt eine Regel, dass eine Aufgabe nur dann ohne Aufsicht laufen darf, wenn du das ausdrücklich freigegeben hast und sie keine Schritte von dir enthält. Bitte schau dir auf GitHub die Tabelle der Akzeptanzkriterien und die Fragen 13 und 15 an und bestätige, ob das Vorhaben wirklich erst nach Phase B weitergeht.

## Nachtrag (aufrufende Sitzung, 2026-12-16)

Ausgelassen ist nur ein letzter Hinweis des Agenten an die aufrufende Sitzung (Ablage als eigene Datei `specify-2.md`). Er enthielt einen lokalen Pfad und ist mit dieser Datei umgesetzt.

| # | Umgang |
|---|---|
| 1 | Behoben: zweite Zeile „Spec“ 12:44–12:50 in `zeiten.md`, Summen angepasst. Die Wartezeit auf die Antwort des Inhabers wurde nicht gemessen und ist vermerkt. |
| 2 | Behoben: „Nicht im Umfang“ und Constitution-Check XI erlauben dem Einstieg Wählen, Starten, Überwachen und das Schreiben von Status und Protokoll, aber keine eigene Schleife mit Werkzeugaufrufen. |
| 3 | Behoben: neues AK-24 (ohne Aufsicht nur nach Bestätigung je Task und bei erfüllten Bedingungen aus R7, sonst verweigert der Einstieg den Start), Constitution-Check IX ergänzt. |
| 4 | Behoben: G4 enthält nur das Gesetzte, die Annahme steht in Frage 15. Die Roadmap nennt die Annahme mit Verweis auf Frage 15. |
| 5 | Behoben: B8 nennt die Zuordnung eines Modells je Task. AK-22 gilt nur für Vorhaben (Klasse V, `tasks.md`). |
| 6 | Behoben: Zeile „Kit modellagnostisch (Vorhaben 10)“ mit Soll „nach dem Plan“ in der Soll/Ist-Tabelle der Roadmap. |

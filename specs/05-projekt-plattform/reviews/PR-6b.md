## Review: codeslage/werkstatt#125 (feature/docs-internal-6b, e3b9b46) · Vorhaben 05-projekt-plattform · Tasks T-32, T-34 (PR-6b)

Ergebnis: ❌ nicht mergebar (offene 🔴)

### Befunde

| # | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
|---|---|---|---|---|---|
| 1 | 🔴 | `specs/05-projekt-plattform/zeiten.md:124` (Folgewert Summe `:140`) | Die letzte Zeile „Arbeit 16:48 bis 17:05 (0:17), Protokoll, Tasks, Zeiten, Review PR-6b“ hat ein Ende, das zum Zeitpunkt des Commits noch in der Zukunft lag. Die Methode (`zeiten.md:10`) verlangt Start und Ende „nach der Systemuhr (`date`), nicht geschätzt“. | Commit e3b9b46 mit dieser Zeile hat den Zeitstempel 16:51:35 (CET), und dieses Review lief um 16:53. Das Ende 17:05 wurde also nicht abgelesen, sondern geschätzt. Damit sind auch die Summe „Implement PR-6 1:01 / 18:41“ und das Ist in `tasks.md` geschätzt. Abhilfe: Ende nach Abschluss mit `date` ablesen und die Summe neu rechnen. | XIV |
| 2 | 🟡 | `specs/05-projekt-plattform/tasks.md:79-84` | Ist-Werte 0,1 / 0,25 / 0,25 / 0,15 / 0,1 / 0,1. Die Methode (`zeiten.md:13`) verlangt pro Task die Rundung auf Viertelstunden, mindestens 0,25 h. Die PRs bis Schritt 5 haben das eingehalten (dort überall mindestens 0,25). | T-30, T-33, T-34 und T-35 haben Werte unter 0,25 und keine Viertelstunden. Die Retro-Auswertung (Soll/Ist je Task) rechnet also mit Werten, die nach der eigenen Regel nicht vorkommen dürfen. Außerdem ist das Ist laut Methode die Gesamtzeit mit Wartezeit (18:41). Die Summe der Ist-Werte (0,95 h) entspricht aber nur der Arbeitszeit. Das ist in PR-5 schon genauso gelaufen, sollte aber einmal bewusst entschieden werden. | XIV |
| 3 | 🟡 | `specs/05-projekt-plattform/tasks.md:83`; `specs/05-projekt-plattform/spec.md:81` | T-34 steht auf ✅, obwohl der Test aus der Spalte „Test“ (die Probe mit der Test-Adresse) nicht gemacht wurde. Der Nachweis von AK-24 in der Spec („Probe mit Test-Person: freischalten, lesen, entfernen, abgelehnt“) ist unverändert. Die Entscheidung des Inhabers steht nur in Protokoll, Tasks und Runbook. Ein verfolgbarer offener Punkt fehlt (Task oder Issue). | Der Teil „eine entfernte Person verliert den Zugang“ ist ungeprüft. Kommt bis zum Ende der Phase keine weitere Person dazu, bleibt die Probe aus. Dann kann Verify (Stufe 7, „alle AKs nachgewiesen“) AK-24 nicht als belegt abnehmen. Die Tabelle zeigt dort aber ✅, wer nur die Tasks liest, hält AK-24 für erledigt. Abhilfe: T-34 als teilweise erledigt markieren oder einen Folgepunkt anlegen (eigene Task oder Issue). Soll Verify ohne die Probe abnehmen dürfen, die Abweichung mit der Entscheidung des Inhabers bei AK-24 in der Spec festhalten (Spec steht über Tasks). | II, I |
| 4 | 🟡 | `docs/protokolle/2026-12-15-05-t-30-t-35-docs-internal.md:14-20` | Laut `tasks.md:81` ist der Nachweis für T-32: „Übersicht sichtbar nach Anmeldung (Protokoll)“. Das Protokoll belegt nur, dass `/cwk-status/` ohne Anmeldung umgeleitet wird (Punkt 7) und dass nach der Anmeldung die Startseite mit sechs Repos zu sehen ist (Punkt 8). Dass die Seite „CWK-Übersicht“ nach der Anmeldung angezeigt wird, steht nirgends. | Ein Fehler beim Bauen der Seite fiele nicht auf, etwa eine kaputte Frontmatter oder eine Seite, die nicht in der Navigation auftaucht. T-32 ist trotzdem ✅, und AK-10 („eine Übersicht zeigt …“) hat für den internen Weg keinen Beleg. Abhilfe: Nach der Anmeldung `/cwk-status/` aufrufen und protokollieren, dass Tabelle und Datum „Zuletzt geändert“ zu sehen sind. | II |
| 5 | 🟡 | `docs/runbooks/platform-setup.md:75`, `infra/tofu/live/access.tf:5` | Beide Stellen sagen, der Einmal-Code sei die einzige Anmeldemethode. Laut Protokoll Punkt 9 (`…docs-internal.md:24`) bietet die echte Anmeldeseite zusätzlich „Cloudflare“ an. Der Widerspruch ist bemerkt, aber im PR nicht aufgelöst. | Wer das Runbook befolgt, hält die Einrichtung für vollständig, obwohl eine zweite Methode aktiv ist. Mehr lesen kann dadurch niemand: Die Policy prüft die Mail-Adresse. Die Doku beschreibt aber nicht den echten Betrieb. Abhilfe: die Methode abschalten oder in der Anwendung beschränken, oder Runbook und Kommentar an den echten Stand anpassen. | XII, X |
| 6 | ⚪ | `infra/tests/platform-workflows.test.ts:100` | Der Kommentar nennt für T-32 „AK-10, AK-13“, `tasks.md:81` nennt „AK-10, AK-11“. Genau diese Abweichung wurde in platform#22 als Befund 2 korrigiert. | Wer AK-11 bis in den Test verfolgt, findet ihn nicht. Kein Laufzeitfehler. | XV |
| 7 | ⚪ | `specs/05-projekt-plattform/reviews/PR-6-platform.md:156-159` | Befund 1 wurde mit einem neuen Workflow-Schritt umgesetzt (platform 8ff5747), aber nicht erneut reviewt. Laut `code-review.md:23` läuft das Review danach erneut, frühere PRs haben dafür `-2`-Dateien. Ich habe den Schritt in `platform/main` hier mitgeprüft: Bei leerer Antwort liefert `.[0].commit.committer.date // empty` einen leeren Wert, `test -n` schlägt fehl, und mit `bash -e` wird der Lauf rot. Das ist korrekt. | Kein Fehlverhalten gefunden. Nur der Prozessschritt fehlt. | – |
| 8 | ⚪ | `CHANGELOG.md:13` | Der Eintrag fasst PR-6a und PR-6b zusammen, verweist aber nur auf #123. | Wer den Eintrag zurückverfolgt, findet den Drift-Schritt und den Test für `portal.yml` (#125) nicht. | XII |

### Checkliste

| # | Prüfpunkt | ✅/❌/– | Anmerkung |
|---|---|---|---|
| 1 | Auftrag | ✅ | Drift-Schritt (T-33 „wöchentlich ab PR-6b“), Test für `portal.yml` (T-32), Protokoll, Runbook-Schritt 7, Tasks, Zeiten und Review von platform#22 gehören alle zu Schritt 6. Nichts darüber hinaus. Fehlende Nachweise siehe Befunde 3 und 4. |
| 2 | Korrektheit | ✅ | Der Drift-Schritt bekommt `CLOUDFLARE_API_TOKEN` (nur lesend) aus dem Job und die Konto-ID aus dem Secret. Der Lauf auf e3b9b46 ist grün, `docs-internal.test.ts` mit 13 von 13 Tests. Der neue Test prüft die Reihenfolge per `indexOf`. Ein Kommentar mit `--visibility internal` vor dem öffentlichen Upload würde ihn fälschlich rot machen, nie fälschlich grün. |
| 3 | Tests | ❌ | Den neuen Test habe ich lokal mit Token ausgeführt. Er ist grün, 12 von 13 Tests in der Datei sind grün. Rot ist nur der bekannte Fall „status.yml im letzten echten Lauf grün“ (offene Sync-PRs, nicht Teil dieses PRs). Kein Test wurde abgeschwächt. Die Lücken liegen bei den manuellen Nachweisen: AK-24 (Befund 3) und T-32 nach der Anmeldung (Befund 4). |
| 4 | Eingaben | ✅ | Keine neuen Eingaben. Die API-Antworten im Test werden weiter auf ihre Form geprüft (`list`, `pagesHost`). |
| 5 | Sicherheit | ✅ | Keine Secrets und keine Mail-Adressen im Diff. Die Konto-ID kommt aus einem Secret. Der Drift-Check nutzt nur den Token, der nur lesen darf. Zur zweiten Anmeldemethode siehe Befund 5: Sie öffnet keinen zusätzlichen Zugang. |
| 6 | Datenschutz | ✅ | Keine personenbezogenen Daten im Repo. Die Mail-Liste bleibt im Secret. Access steht seit PR-6a in `dsgvo.md`. |
| 7 | Mensch im Loop | – | keine KI-Ausgaben |
| 8 | Zerstörerisches | – | Nichts wird gelöscht. Der Drift-Check liest nur. |
| 9 | Code-Qualität | ✅ | Kleine, klar benannte Änderungen. Den veralteten Kommentarteil „ab PR-6b“ hat der PR entfernt. AK-Angabe im Kommentar siehe Befund 6. |
| 10 | Abhängigkeiten | – | keine neuen Pakete und keine neuen Actions |
| 11 | Fehler | ✅ | Wird das interne Portal einmal ohne Anmeldung erreichbar, wird der wöchentliche Drift-Check rot, und die Mail geht wie bei den anderen Schritten raus. |
| 12 | Doku | ❌ | Runbook, Protokoll, Tasks und CHANGELOG sind nachgezogen. Es fehlen: Runbook und Kommentar zur Anmeldemethode (Befund 5), die Zeiten nach der Systemuhr (Befund 1) und die Abweichung zu AK-24 in der Spec (Befund 3). |

CI auf e3b9b46 zum Zeitpunkt des Reviews: Scan, Spec-Check, Format, Rechtschreibung, Lint, Typecheck, Knip, Modulgrenzen, IaC, Infra-Tests und Drift grün. „Code / Tests“, „Webseite (E2E + Lighthouse)“ und „Image (Compose + Smoke)“ liefen noch.

### Zusammenfassung für den Inhaber

Dieser PR schließt das interne Docs-Portal ab: Der wöchentliche Drift-Check prüft jetzt auch, dass das interne Portal ohne Anmeldung über keinen Weg lesbar ist. Ein neuer Test stellt sicher, dass die interne Seite getrennt und erst nach der öffentlichen gebaut wird. Technisch ist das solide, das Risiko gering. Blockiert wird der PR von einer Kleinigkeit: In der Zeiterfassung steht eine Endzeit, die beim Speichern noch in der Zukunft lag, also geschätzt statt abgelesen. Außerdem steht der manuelle Test (T-34) auf „erledigt“, obwohl die vertagte Probe noch fehlt. Ohne einen offenen Punkt oder einen Vermerk in der Spec lässt sich die Probe leicht vergessen, und bei der Abnahme der Phase fehlt dann der Nachweis, dass eine entfernte Person den Zugang verliert. Bitte melden Sie sich zum Ausprobieren im privaten Browserfenster an und rufen Sie die Seite „CWK-Übersicht“ auf: Tabelle und Datum „Zuletzt geändert“ müssen zu sehen sein. Prüfen Sie dabei auch, ob die zusätzliche Anmeldung „Cloudflare“ gewollt ist.

---

### Nachtrag zur Umsetzung

- **Befund 1 (🔴):** umgesetzt. Die letzte Zeile in `zeiten.md` endet jetzt mit der von `date` abgelesenen Uhrzeit beim Commit der Umsetzung. Die Summe ist neu gerechnet.
- **Befund 2 (🟡):** umgesetzt wie in PR-5: je Task 0,25. Die lange Wartezeit über Nacht steckt nicht im Ist je Task, sondern steht getrennt in `zeiten.md`. Ob das Ist je Task künftig die Wartezeit enthalten soll, ist eine Frage für die Retro.
- **Befund 3 (🟡):** umgesetzt. Die Probe ist als eigene Task T-34b (⬜, AK-24) ausgelagert. T-34 umfasst nur noch die Anmeldung und das Runbook. Protokoll Punkt 8 nennt T-34b. Die Spec bleibt unverändert: AK-24 gilt bis zu T-34b als teilweise belegt und wird in Stufe 7 so geführt.
- **Befund 4 (🟡):** umgesetzt. Der Inhaber hat nach der Anmeldung `/cwk-status/` aufgerufen, Datum und Tabelle sind zu sehen (Protokoll Punkt 8). T-32 ✅.
- **Befund 5 (🟡):** umgesetzt. Runbook (Abschnitt 3) und Kommentar in `access.tf` beschreiben den echten Stand: Einmal-Code und zusätzlich die Anmeldung mit Cloudflare-Konto. Auf jedem Weg zählt nur die Mail-Liste.
- **Befund 6 (⚪):** umgesetzt, „AK-10, AK-11“.
- **Befund 7 (⚪):** Den Schritt aus platform 8ff5747 hat dieses Review mitgeprüft, ohne Befund. Das gilt als Nachreview zu `PR-6-platform.md`, Befund 1. Vermerkt dort im Nachtrag.
- **Befund 8 (⚪):** umgesetzt, CHANGELOG nennt #123 und #125.

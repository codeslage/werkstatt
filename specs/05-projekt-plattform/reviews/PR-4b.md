## Review: feature/cwk-status-4b (gegen origin/main, Commit 45e9c01) · Vorhaben 05-projekt-plattform · Tasks T-22, T-23 (PR-4b) plus Scan-Ausnahme in .gitleaks.toml

Ergebnis: ✅ mergebar (keine offenen 🔴). T-22 und T-23 sind in `tasks.md` zu Recht weiter ⬜: `history.yml` ist noch rot, und der Mail-Eingang ist noch nicht bestätigt.

### Befunde

| #   | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
| --- | ---- | ----------- | ------ | ---------- | ------- |
| 1   | 🟡   | specs/05-projekt-plattform/tasks.md:62 (T-23) gegen plan.md:249 (AK-22) | Die Testgrundlage von T-23 ist in `tasks.md` geändert: statt des provozierten Funds mit Kanarienbegriff in `cwk-sample` zählt jetzt der echte Fund in `quiz`. Der Plan verlangt in der Teststrategie weiter den Kanarienbegriff. Plan und Tasks widersprechen sich, und eine Entscheidung des Inhabers zum Ersatz ist nicht festgehalten. | Der echte Fund kam aus der eigenen Adress-Regel und aus einer Secret-Regel. Ein Treffer der **Sperrliste** in einem öffentlichen Projekt-Repo ist im zentralen Scan nie provoziert worden. Dass ein solcher Treffer erkannt wird und eine Mail auslöst, ist für AK-22 also nicht belegt. Entweder den Kanarien-Test nachholen oder den Ersatz vom Inhaber bestätigen lassen und `plan.md` anpassen. | II, IV |
| 2   | ⚪   | docs/runbooks/historien-scan.md:19 (Abschnitt 2) | Dort steht weiter „Im Log stehen Regel, Datei und Commit“. Das stimmt nicht: `public-scan` ruft gitleaks ohne `-v` auf. Lokal mit gitleaks 8.30.1 nachgeprüft: Die Ausgabe enthält nur „leaks found: N“. Der neue Satz in Zeile 13 („Das Log nennt nur, in welchen Repos es Funde gibt“) ist richtig, widerspricht aber Abschnitt 2. Der Fehler war schon vorher da, das Runbook wird in diesem PR aber geändert. | Wer bei einem roten Lauf nach Abschnitt 2 vorgeht, sucht im Log Regel, Datei und Commit und findet sie nicht. | XII |
| 3   | ⚪   | docs/secrets.md:3 | Die Zeile `PUBLIC_BLOCKLIST` (Z. 8) ist geändert, im Kopf steht aber weiter „Stand: 2026-11-27“. Derselbe Befund kam schon in reviews/PR-2-2.md #3. | Der Stand im Kopf passt nicht mehr zum Inhalt. | XII |
| 4   | ⚪   | infra/tests/platform-workflows.test.ts:226-231 | Die Strukturprüfung ist schwächer als `simulate-failure.test.ts`. Sie prüft weder `type: boolean` noch `default: false`, und auch nicht, dass der Schritt „Absichtlicher Fehlschlag“ mit `exit 1` endet. | Ein Workflow, dessen Schritt nur `run: echo …` ausführt, oder einer mit `default: true` besteht den Test. | II |
| 5   | ⚪   | specs/05-projekt-plattform/plan.md:238, 249, 253 (Teststrategie) | Der neue Infra-Test `platform-workflows.test.ts` steht nicht in der Spalte „Wo“ der Teststrategie. | Wer im Plan nachsieht, womit T-22 belegt ist, findet den Test nicht. | XII |

### Checkliste

| #   | Prüfpunkt       | ✅/❌/– | Anmerkung |
| --- | --------------- | ------- | --------- |
| 1   | Auftrag         | ✅      | Alle Änderungen gehören zu T-22 oder T-23 oder zum Fehlalarm aus dem ersten T-22-Lauf (Scan-Ausnahme und Test zu `.gitleaksignore`). Die Workflows `status.yml`, `history.yml` und `sync.yml` in platform entsprechen Plan Schritt 4. Zur Abweichung bei T-23 siehe Befund 1. |
| 2   | Korrektheit     | ✅      | `(?i)` ist in der RE2-Syntax von gitleaks gültig und erlaubt nur weiter die reservierten Domains `example.*`. `--secrets-only` nutzt `.gitleaks.toml` nicht, die Ausnahme wirkt also nur bei öffentlichen Repos. Das passt zum Fund in `quiz`, der auf eine eigene Regel zurückgeht. `history.yml` klont mit allen Branches und scannt mit `--log-opts=--all`. Wegen `GITLEAKS_CONFIG_TOML` kann ein gescanntes Repo die Konfiguration nicht über eine eigene `.gitleaks.toml` aushebeln. |
| 3   | Tests           | ✅      | Unit: 338 von 338 grün. Der Fixture-Fall für Großschreibung lief laut Protokoll erst rot, dann grün. Der Test zu `.gitleaksignore` prüft Verhalten mit echtem gitleaks. Infra `platform-workflows.test.ts` selbst ausgeführt: 8 von 9 grün, rot ist wie angekündigt nur „history.yml war im letzten echten Lauf grün“ (failure). Nichts abgeschwächt. Siehe Befunde 1 und 4. |
| 4   | Eingaben        | ✅      | Der Infra-Test prüft die Form der GitHub-Antworten (`list()`) und wirft bei unerwarteter Form einen Fehler. |
| 5   | Sicherheit      | ✅      | Keine Secrets im Diff. Fremde Actions sind auf einen Commit gepinnt. `history.yml` läuft mit `permissions: {}` und dem Token der Lese-App, `status.yml` braucht `contents: write` nur für den Branch `cwk-status`. Treffer bleiben geschwärzt, das Log nennt nur Repo-Namen. Das Fixture nutzt eine Platzhalter-Domain. Die Freigabe per `.gitleaksignore` liegt beim Projekt-Repo und läuft dort über einen PR, das Runbook beschreibt das. |
| 6   | Datenschutz     | ✅      | Keine personenbezogenen Daten in Logs oder Doku. Im Protokoll stehen nur Regel, Datei und Commit. |
| 7   | Mensch im Loop  | –       | Keine KI-Ausgaben. |
| 8   | Zerstörerisches | –       | Nichts Löschendes. `status.yml` legt den Orphan-Branch nur beim ersten Lauf an. |
| 9   | Code-Qualität   | ✅      | lint, typecheck, depcruise und format sind grün. Knip meldet keinen Fehler, nur 5 Hinweise zur Konfiguration, die es schon vorher gab (`knip.json` ist nicht geändert). Kein toter Code. |
| 10  | Abhängigkeiten  | –       | Keine neuen Pakete. |
| 11  | Fehler          | ✅      | `history.yml` sammelt die Funde je Repo und bricht am Ende mit einer Fehlermeldung ab. Scheitert ein Klon, bricht der Lauf sofort ab (`bash -e`). Den Mail-Weg prüft T-23. |
| 12  | Doku            | ✅      | Das Runbook `historien-scan.md` (zentraler Scan, `.gitleaksignore`) sowie `secrets.md`, CHANGELOG, Protokoll, `zeiten.md` (Summe 0:36 nachgerechnet) und `tasks.md` sind angepasst. spellcheck und spec-check sind grün. Kleinere Lücken in den Befunden 2, 3 und 5. |

### Zusammenfassung für den Inhaber

Die Änderung hält fest, dass in platform jetzt drei Abläufe mit Testschalter laufen: die nächtliche Übersicht, der monatliche Scan der Historie aller Projekt-Repos und der bestehende Sync. Dazu kommt ein Test, der diese Abläufe von außen prüft. Der erste Scan der Historie hat in quiz drei Fehlalarme gefunden. Einen davon behebt dieser PR (Platzhalter-Adressen werden jetzt auch in Großschreibung erkannt). Den dritten muss quiz selbst freigeben, bis dahin bleibt der monatliche Scan rot. Der Test mit dem geheimen Kanarienbegriff ist durch den echten Fund ersetzt worden. Damit ist nie geprüft worden, ob ein Treffer der Sperrliste in einem Projekt-Repo erkannt wird. Entscheide bitte, ob dir das genügt oder ob der Kanarien-Test nachgeholt wird. Prüfe außerdem, ob die Fehler-Mails zu den Läufen von heute 12:46 und 12:49 (Sync, Status und Historien-Scan) bei dir angekommen sind.

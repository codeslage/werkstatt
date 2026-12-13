# Review: Dependabot #106 (setup-node 7.2.0, Nachtrag AK-29)

Ergebnis des Agents `code-reviewer` vom 2026-12-13, unverändert eingefügt (Überschriften eine Ebene tiefer), mit Nachtrag zur Umsetzung.

## Review: codeslage/werkstatt#106 (`dependabot/github_actions/actions/setup-node-7.2.0`, Stand 0fb7e32) · Klasse M (Dependabot) mit Change `2026-12-13-dependabot-cwk-dateien` · Nachtrag AK-29 (04-fundament, T-22)

Ergebnis: ✅ mergebar (keine offenen 🔴, vorausgesetzt der noch laufende CI-Job „Webseite (E2E + Lighthouse)“ wird grün)

Hinweis zur Grundlage: Der lokale `main` im Worktree steht auf bb61d5d und ist veraltet. Geprüft wurde deshalb gegen `origin/main` (34e8717). Gegen diesen Stand ändert der Diff genau 5 Dateien (+8/−7).

### Befunde

| # | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
|---|---|---|---|---|---|
| 1 | 🟡 | `CHANGELOG.md:60`; `specs/04-fundament/tasks.md:127`; `docs/protokolle/2026-11-10-t-22-t-23-dependabot-prettier.md` | Laut Changelog ist der PR der „Nachtrag AK-29 aus 04“. Der Nachtrag ist aber dort, wo er hingehört, nicht eingetragen. `tasks.md:127` verlangt, „den ersten echten Dependabot-PR dieser Ökosysteme in den Protokollen T-22/T-23 … nachtragen“, und steht weiter auf „offen“. Das Protokoll T-22/T-23 nennt #106 nicht. | Nach dem Merge findet jemand, der AK-29 prüft oder die Retro von 04 nachzieht, in `tasks.md` den Punkt weiter als „offen“ und im Protokoll keinen PR für `github-actions`. Die Behauptung im Changelog lässt sich nicht auf einen Nachweis zurückführen. Abhilfe: Protokoll T-22/T-23 um #106 ergänzen (ggf. auch `retro.md:35`) und `tasks.md:127` für `github-actions` auf erledigt setzen. | II, XII |
| 2 | 🟡 | PR-Beschreibung #106 | Die Beschreibung enthält nur den Dependabot-Text. Zum eigenen Commit 0fb7e32 fehlt das Was/Warum: `.github/actions/setup` und die CWK-Quelle `cwk/files/.github/workflows/ci.yml` wurden mitgezogen, #108 ist darin aufgegangen, Bezug zum Change. `aenderungsklassen.md` verlangt bei M ein Was/Warum in der PR-Beschreibung. | Wer #106 auf GitHub liest, sieht „Bump setup-node“ und bekommt Änderungen an der CWK-Quelle, die per Sync in alle Projekt-Repos gehen, ohne dass sie irgendwo erklärt sind. Dass #108 geschlossen wurde, ist ohne Begründung. | XII |
| 3 | ⚪ | `changes/2026-12-13-dependabot-cwk-dateien.md:45` (liegt schon auf `main`, nicht im Diff) | Für die Zeile „#106 wird rot, bis `cwk/files` mitgezogen ist; danach grün“ gibt es in CI keinen roten Lauf als Beleg. Auf dem Branch liefen nur 939bafd (vor dem Pin-Test, grün) und 0fb7e32. Der Merge-Stand 92ef13b ohne mitgezogene Quelle hatte keinen eigenen Lauf. | Wird die Zeile mit „✅ CI am PR“ abgehakt, belegt der CI-Verlauf nur das „grün“, nicht das „rot“. Abhilfe: in die Zeile ehrlich schreiben, dass der rote Fall nur als lokale Gegenprobe belegt ist (siehe Review der Change-Seite, Punkt 2) und grün mit dem CI-Lauf auf 0fb7e32. | II |

### Checkliste

| # | Prüfpunkt | ✅/❌/– | Anmerkung |
|---|---|---|---|
| 1 | Auftrag | ✅ | Alle 7 Pins von setup-node in werkstatt sind gehoben: `ci.yml:116`, `cwk-rules.yml:21,49,86,103`, `.github/actions/setup/action.yml:6` und die CWK-Quelle `cwk/files/.github/workflows/ci.yml:34`. Das entspricht Punkt 5 des Change. Außer `ci.yml` gibt es unter `cwk/files/.github/` keine weitere Datei. Nichts darüber hinaus. |
| 2 | Korrektheit | ✅ | Per GitHub API geprüft: SHA 8fccf151… ist Tag v7.2.0, SHA 949feb24… ist Tag v7.1.0. Die Release Notes enthalten nur Fixes, ein neues optionales Input (`allow-alpha`) und Updates von Abhängigkeiten. Für `node-version: 24` ist kein Breaking Change zu erwarten. |
| 3 | Tests | ✅ | `action-pins.test.ts` grün (3/3), `pnpm test` grün (341/341). Kein Test wurde abgeschwächt. Lokal schlagen die Live-Tests in `infra/tests` fehl (z. B. `cwk-sync`, `cwk-template`, `platform-workflows`). Sie prüfen den Zustand anderer Repos bei GitHub und brauchen die Zugangsdaten der CI, mit dem Diff haben sie nichts zu tun. Der CI-Job „Infra-Tests“ ist grün. Zum Nachweis des roten Falls siehe Befund 3. |
| 4 | Eingaben | – | keine Eingaben von außen |
| 5 | Sicherheit | ✅ | Pins bleiben auf Commit-SHA. Keine Secrets. Secret- und Öffentlich-Scan in der CI grün. |
| 6 | Datenschutz | – | nicht berührt |
| 7 | Mensch im Loop | – | keine KI-Ausgaben |
| 8 | Zerstörerisches | – | nichts. #108 ist geschlossen und nicht gelöscht. |
| 9 | Code-Qualität | ✅ | keine alten Pins mehr übrig (grep) |
| 10 | Abhängigkeiten | ✅ | Update einer bestehenden, offiziellen Action (MIT), aktiv gepflegt. Klasse M laut `aenderungsklassen.md` (GitHub Actions bleiben M). |
| 11 | Fehler | – | nicht berührt |
| 12 | Doku | ❌ | Den Changelog-Sammeleintrag gibt es. Der zugesagte Nachtrag zu AK-29 fehlt (Befund 1), ebenso das Was/Warum in der PR-Beschreibung (Befund 2). Prettier und cspell grün. |

### Zusammenfassung für den Inhaber

Die Änderung hebt einen Baustein der automatischen Prüfungen (die Node-Einrichtung in GitHub Actions) auf die neue Version 7.2.0, und zwar überall in werkstatt und auch in der Vorlage, die per Sync an alle Projekt-Repos geht. Die Version ist geprüft und gehört zum offiziellen Release. Sie bringt nur Fehlerbehebungen, deshalb ist das Risiko gering. Offen sind zwei Doku-Punkte: Der Nachweis zu AK-29 aus dem Fundament-Vorhaben ist zwar angekündigt, aber nicht eingetragen, und die PR-Beschreibung erklärt den eigenen Zusatz-Commit nicht. In einer Vorschau gibt es nichts auszuprobieren. Nach dem Merge und dem nächsten Sync sollten die Prüfungen in den Projekt-Repos weiter grün laufen, und dort sollten keine neuen Dependabot-PRs für die CI-Datei auftauchen.

### Nachtrag zur Umsetzung

- **Befund 1 (🟡) behoben:** Das Protokoll T-22/T-23 hat einen Nachtrag vom 2026-12-13 (Schritt 21). `tasks.md` steht für `github-actions` auf erledigt, `docker` und `docker-compose` bleiben offen. Die AK-29-Zeile in `retro.md` nennt #106.
- **Befund 2 (🟡) behoben:** Die PR-Beschreibung von #106 hat jetzt einen Abschnitt mit Was und Warum zum eigenen Commit und zu #108.
- **Befund 3 (⚪) behoben:** Die Nachweis-Zeile der Change-Seite sagt jetzt ehrlich, dass der rote Fall nur als lokale Gegenprobe belegt ist und der grüne mit der CI auf 0fb7e32.

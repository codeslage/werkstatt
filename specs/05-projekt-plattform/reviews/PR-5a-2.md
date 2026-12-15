## Review: feature/docs-portal-5a (lokal, Commits ea15028 + 93b0b24) · Vorhaben 05-projekt-plattform · Tasks T-24, T-25 · Nachreview zu `reviews/PR-5a.md`

Ergebnis: ✅ mergebar

Grundlage: `CONSTITUTION.md`, `docs/prozess/code-review.md`, erstes Review `reviews/PR-5a.md`, Protokoll `docs/protokolle/2026-12-13-05-t-24-t-29-docs-portal.md` (Punkt 5), Diff `origin/main...HEAD` (24 Dateien) und Commit 93b0b24 einzeln. `tools/cwk/src/collect.ts`, `apps/docs/src/content.config.ts` und `tools/cwk/test/cli.test.ts` habe ich vollständig gelesen. Lokal ausgeführt: `pnpm test` (363/363 grün), `lint`, `typecheck` (inkl. `astro check`), `knip` (Exit 0, nur Konfigurationshinweise wie auf `main`), `depcruise`, `spec-check`, `format`, `spellcheck`: alles grün. Für 🔴 1 habe ich zusätzlich `tools/public-scan` gegen Wegwerf-Ordner im Scratchpad laufen lassen, mit einem frei erfundenen Begriff über `PUBLIC_BLOCKLIST`. Die Sperrliste habe ich nicht gelesen.

### Stand der Befunde aus PR-5a

| # | Grad | Stand | Beleg |
|---|---|---|---|
| 1 | 🔴 | behoben | `scan()` (`collect.ts:105-116`) kopiert jede `.md` aus dem Ausgabeordner flach nach `<workDir>/scan/page-N.md` und scannt nur diese Kopie. Ich habe nachgeprüft, dass die Lücke ohne den Fix noch besteht: Bei einer Datei unter `docs/vendor/bundle/` liefert der Scan Exit 0. Die flache Kopie schließt sie. Gescannt wird der umgewandelte Inhalt, also genau das, was gebaut wird (nach `toPage`, samt Titel und Startseite). Astro lädt nur `**/*.{md,mdx}` aus dem Ausgabeordner (`content.config.ts`), und `collect` schreibt dort nur `.md` und die Marker-Datei hinein. Damit gibt es keine Datei, die gebaut, aber nicht gescannt wird. Der Scan ist fail-closed: Jeder Status außer 0 (auch fehlendes gitleaks) bricht ab und löscht den Inhalt. Gegenprobe: Eine Datei mit NUL-Byte überspringt gitleaks 8.30.1 nicht als Binärdatei (Exit 1). Abgedeckt durch Tests mit dem echten Scan für `vendor/bundle` und `node_modules`. |
| 2 | 🟡 | behoben | Neue Option `public-scan --ignore-allow` reicht `--ignore-gitleaks-allow` an gitleaks durch, `collect` setzt sie. Getestet in `public-scan.test.ts` (ohne Option kein Fund, mit Option Fund) und in `collect.test.ts` mit dem echten Scan. |
| 3 | 🟡 | behoben | `catch` in `collectDocs` (`:144-147`) löscht den Ausgabeordner bei jedem Fehler. Getestet mit einem fehlschlagenden Klon. `prepareOut` liegt bewusst vor dem `try`, deshalb wird ein abgelehnter fremder Ordner nicht gelöscht. |
| 4 | 🟡 | behoben | `prepareOut` (`:121-133`) lehnt `--out` ab, wenn es `--source` ist oder `--source` enthält. Einen nicht leeren Ordner ohne `.cwk-collect` leert es nicht. Auch `--out /` scheitert an der zweiten Prüfung. Beide Fälle sind getestet, ebenso das Überschreiben eines früheren Laufs. |
| 5 | 🟡 | behoben | Repo `ohne` (privat, ohne `cwk.json`) im Fixture: öffentlich nicht enthalten, intern enthalten. |
| 6 | ⚪ | behoben | `headingLine` übergeht Codeblöcke, `toPage` normalisiert CRLF. Beides getestet. |
| 7 | ⚪ | behoben | `--source` ist Pflicht und muss `tools/public-scan/src/cli.ts` enthalten (`cli.ts:213-216`). Getestet. |

**Angepasste Tests:** Nichts wurde abgeschwächt. Die Baumprüfung erwartet zusätzlich `.cwk-collect` und ist weiter ein exakter Vergleich. Der Test zur Kommandozeile prüft jetzt den Scan-Ordner und `--ignore-allow` (gleich streng). Das tatsächliche Verhalten belegen die Tests mit dem echten Scan, und die sind mehr geworden. Die Erwartung im internen Fall ist wegen des neuen Fixture-Repos um `ohne` erweitert, weiterhin mit `toEqual`.

### Befunde

| # | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
|---|---|---|---|---|---|
| 1 | ⚪ | `tools/cwk/src/collect.ts:106` gegen `:85` | Der Scan-Ordner `<workDir>/scan` liegt im selben Ordner wie die Klone `<workDir>/<repo>`. | Gibt es in der Org ein Repo namens `scan`, liegt die flache Kopie in dessen vollständigem Klon. Der Scan prüft dann den ganzen Quellcode dieses Repos gegen die Sperrliste, auch wenn das Repo privat ist und nichts davon veröffentlicht wird. Ein dort erlaubter Begriff bricht den öffentlichen Build ab. Durchlassen kann das nichts, es gibt nur einen Fehlalarm. Abhilfe: einen eigenen Ordner per `mkdtemp` nehmen oder einen Namen, den kein Repo haben kann. | XVI |
| 2 | ⚪ | `tools/cwk/test/cli.test.ts:106` | Der Kommentar „Vor jedem Zugriff auf Git oder GitHub (T-21): beide App-Tokens sind Pflicht.“ wurde vom Test `status verlangt die Tokens beider Apps` entfernt und steht jetzt verwaist am Ende von `describe('cwk CLI: collect')`, ohne Test darunter. | Wer die Datei liest, ordnet den Kommentar keinem Test zu, und am `status`-Test fehlt der Bezug zu T-21. | XV |

### Checkliste

| # | Prüfpunkt | ✅/❌/– | Anmerkung |
|---|---|---|---|
| 1 | Auftrag | ✅ | Der zweite Commit setzt nur die Befunde aus PR-5a um. Die neue Option in `tools/public-scan` gehört zu Befund 2 und damit zu AK-15. |
| 2 | Korrektheit | ✅ | Die Fehlerpfade aus dem ersten Review sind geschlossen. Die Zuordnung zu den Sites ist unverändert richtig. Rest: ⚪ 1 (nur Fehlalarm). |
| 3 | Tests | ✅ | Laut Protokoll Tests zuerst (9 rot, dann grün). AK-15 ist mit dem echten Scan für die ausgelassenen Pfade und für Inline-Ausnahmen abgedeckt, AK-14 für ein privates Repo ohne `cwk.json`. Angepasste Tests sind nicht abgeschwächt (siehe oben). |
| 4 | Eingaben | ✅ | `--source` wird jetzt geprüft, `--out` gegen fremde Ordner geschützt. `cwk.json` wird weiter per Schema geprüft. |
| 5 | Sicherheit | ✅ | Keine Secrets im Diff. Der Scan erfasst alles, was gebaut wird, beachtet keine Inline-Ausnahmen und ist fail-closed. Die Fehlermeldung nennt keinen Inhalt. |
| 6 | Datenschutz | – | Keine personenbezogenen Daten. |
| 7 | Mensch im Loop | – | Keine KI-Ausgaben. Veröffentlicht wird erst mit PR-5b. |
| 8 | Zerstörerisches | ✅ | Das rekursive Löschen ist auf eigene oder leere Ordner beschränkt. Den Checkout von `werkstatt` und Ordner darüber lehnt `collect` ab. |
| 9 | Code-Qualität | ✅ | Kurze Funktionen (`headingLine`, `prepareOut`), Kommentare erklären das Warum, knip und depcruise sind grün. Kleinigkeit: ⚪ 2. |
| 10 | Abhängigkeiten | ✅ | Keine neuen gegenüber dem ersten Review. |
| 11 | Fehler | ✅ | Jeder Fehler wird weitergereicht und hinterlässt keinen halben Inhalt. Meldungen haben Kontext (`--out …`, `--source …`). |
| 12 | Doku | ✅ | Runbook `docs-portal.md` beschreibt flache Kopie, `--ignore-allow`, das Löschen bei Fehlern, den Marker und `--source` als Pflicht. Der lokale Aufruf ist angepasst. Protokoll Punkt 5 und `zeiten.md` sind aktualisiert. |

### Zusammenfassung für den Inhaber

Alle sieben Punkte aus dem ersten Review sind behoben, auch der kritische: Vor der Veröffentlichung prüft das Werkzeug jetzt jede Seite, die tatsächlich gebaut würde, gegen die Sperrliste. Versteckte Unterordner kommen nicht mehr durch, und Ausnahme-Markierungen im eingesammelten Text zählen nicht. Bricht ein Lauf ab, bleibt nichts Halbes liegen, und das Werkzeug leert nur noch Ordner, die es selbst angelegt hat. Ihr Arbeitsordner kann also nicht mehr versehentlich gelöscht werden. Übrig sind zwei Kleinigkeiten ohne Risiko für die Veröffentlichung. Zum Ausprobieren lokal (Runbook `docs-portal.md`, Abschnitt 2): einmal mit `--out` auf einen Ordner mit eigenen Dateien starten. Das muss abgelehnt werden, und die Dateien müssen bleiben. Danach einen normalen Lauf machen und das gebaute Portal ansehen.

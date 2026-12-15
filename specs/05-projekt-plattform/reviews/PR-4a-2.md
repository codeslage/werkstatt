## Review: feature/cwk-status (gegen origin/main, Commits 21e4c5f + 19fb71e) · Vorhaben 05-projekt-plattform · Tasks T-21, Nachtrag T-40 (PR-4a, Nachreview zu reviews/PR-4a.md)

Ergebnis: ✅ mergebar (keine offenen 🔴; ein neues 🟡, im selben PR beheben oder als Issue begründen)

Geprüft im Checkout `/private/tmp/claude-501/s/998855273109/scratchpad/p4`. Gelesen habe ich: das Review PR-4a, Protokoll Punkt 4, Plan (Abschnitt „Erinnerung“, v4.7), die T-21-Zeile in tasks.md, das Runbook cwk-sync.md (Abschnitt 6) sowie `status.ts`, `status-collect.ts`, `cli.ts`, `source.ts` und `check.ts` vollständig. Dazu den Diff der Tests aus 19fb71e. Den Entwurf `status.yml` (platform, Branch `feature/status-history`) habe ich mitgelesen. Ausgeführt: `pnpm test` (334/334 grün), `typecheck`, `lint`, `knip` (nur die bekannten Konfigurationshinweise), `depcruise`, `format`, `spellcheck` und `spec-check`. Alles ist grün.

### Stand der Befunde aus PR-4a

| #    | Stand                      | Nachweis |
| ---- | -------------------------- | -------- |
| 🔴 1 | behoben                    | `safeRepoState` (status-collect.ts:189-203) fängt die Fehler je Repo ab. Ein unbekannter Pin endet in `behindSinceOrNone` und im try/catch um `isAncestor` als Meldung „Pin … liegt nicht in werkstatt/main“. Eine ungültige `cwk.json` ergibt „Daten nicht lesbar: …“ mit Repo-Präfix. Die Tests werfen jetzt wirklich (status-collect.test.ts, „ein kaputtes Repo stoppt den Lauf nicht“) und prüfen, dass die übrigen Repos weiterlaufen. |
| 🔴 2 | behoben                    | `newCommits` (status-collect.ts:90-110) prüft ab dem SHA in `state.checked` über `compare/<last>...<head>`. Ein Status ungleich `ahead` wird als „neu geschrieben“ gemeldet. Den neuen Stand übernimmt erst die CLI (cli.ts:193), und zwar nur, wenn das Repo fehlerfrei gelesen wurde. Ein Repo mit Fehler wird also in der nächsten Nacht ab dem alten Stand erneut geprüft, und Commits gehen dabei nicht verloren. Das Fenster von 48 h gilt nur noch beim ersten Lauf und steht so im Runbook. |
| 🟡 3 | behoben                    | `matchesAll` (check.ts:75-80) entfernt Kommentare am Zeilenende und erkennt `/**` und `**/*.*`. Die drei Formen aus dem Review sind getestet. Zusätzlich nachgeprüft: Legt eine Form außerhalb dieser Regel trotzdem alles still (z. B. `"{**,x}"` oder `enabled: false` im Block), endet cspell 10.5.2 mit „No files found to check“ und Exit 1. Die CI wird dann also auch ohne diese Regel rot. |
| 🟡 4 | behoben                    | `parseState` (status.ts:139-155) prüft die Schlüssel (`<repo>#<pr>`, `<repo>`) und die Werte (Datum im Format JJJJ-MM-TT bzw. 40-stelliger SHA). Arrays und `null` werden abgelehnt, und die Meldung nennt den Pfad. Getestet. |
| 🟡 5 | behoben                    | Die T-21-Zeile in tasks.md nennt `state.json` und Plan v4.7. Der Kopf von tasks.md verweist auf v4.7. |
| ⚪ 6 | behoben, mit neuer Lücke   | siehe neuen Befund 1 |
| ⚪ 7 | behoben                    | Kommentar in status-collect.ts:145 |
| ⚪ 8 | im Entwurf umgesetzt       | `status.yml`: „Zustand sichern“ läuft mit `if: always()`. Die Zeile zu `codeslage-cwk` in docs/secrets.md nennt die Abfrage der Installation. |

### Befunde

| #   | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
| --- | ---- | ----------- | ------ | ---------- | ------- |
| 1   | 🟡   | tools/cwk/src/status.ts:105-107 (zusammen mit status-collect.ts:105-107, 161-167, 175) | Bei einem Repo ohne `cwk.json` lässt `repoErrors` die `checkErrors` weg. Genau dort legt die neue Ersatzprüfung aber die Meldung „main wurde … neu geschrieben“ ab. Gleichzeitig wird `mainSha` gesetzt, und die CLI schreibt den neuen Stand nach `state.checked`. Die Meldung geht damit verloren, und am nächsten Tag gilt das Repo als geprüft. | Nachgeprüft mit `evaluateStatus`: Ein privates, nicht angebundenes Repo mit `checkErrors: ['main wurde seit dem letzten Lauf (aaaaaaa) neu geschrieben …']` und `mainSha` ergibt nur `["intern2: nicht angebunden, cwk.json fehlt"]`, während `checked` auf den neuen SHA vorrückt. Der Force-Push in diesem Repo wird also nie gemeldet. Der Lauf ist wegen „nicht angebunden“ zwar rot, aber der Inhaber erfährt nicht, dass `main` neu geschrieben wurde. Lösung: in Zeile 106 auch `...repo.checkErrors` ausgeben und einen Test dazu schreiben. | XVI, II (AK-4) |
| 2   | ⚪   | tools/cwk/src/status-collect.ts:102, docs/runbooks/cwk-sync.md:69 | Ist der in `state.checked` gespeicherte SHA auf GitHub nicht mehr auffindbar, antwortet `compare` mit 404. Das Repo landet dann jede Nacht bei „Daten nicht lesbar“, und `checked` rückt nie vor. Das Runbook beschreibt keinen Ausweg, nämlich den Eintrag in `state.json` auf `cwk-status` zu löschen. | Ein privates Repo wird gelöscht und unter demselben Namen neu angelegt. Ab dann ist jede Nacht rot, bis jemand `state.json` von Hand ändert. | X, XVI |
| 3   | ⚪   | tools/cwk/src/status.ts:161-166 | In der Übersicht steht bei einem Pin aus einem Fork in der Spalte „Rückstand“ der Wert „aktuell“, weil `behindSinceOrNone` dann `undefined` liefert. | Ein Repo pinnt einen Fork-Commit: In der Fehlerliste steht „Pin … liegt nicht in werkstatt/main“, in der Übersicht (AK-10) aber „aktuell“. Besser wäre z. B. „unbekannt“. | XVI |
| 4   | ⚪   | .github/workflows/status.yml:68-72 (platform, `feature/status-history`, Hinweis für PR-4b) | „Zustand laden“ behandelt jeden Fehler von `git fetch` so, als gäbe es den Branch nicht. | Ein kurzer Netzwerkfehler beim Laden führt zu einem leeren Zustand. Erinnerungen, die schon verschickt wurden, kommen dann am selben oder nächsten Tag noch einmal. Klappt der Fetch in „Zustand sichern“ wieder, überschreibt der verkleinerte Zustand den alten. Vorschlag: mit `git ls-remote --exit-code origin cwk-status` unterscheiden, ob der Branch fehlt oder der Abruf gescheitert ist, und im zweiten Fall abbrechen. | XVI |
| 5   | ⚪   | docs/protokolle/2026-12-06-05-t-21-t-23-status.md:11; specs/05-projekt-plattform/plan.md:154 | Im Protokoll steht in Punkt 3 noch `reminders.json`, Punkt 4 erwähnt die Umbenennung nicht. Im Plan steht doppelt „geschrieben“: „Geschrieben wird die Datei geschrieben vom …“. | – | XII |

### Checkliste

| #   | Prüfpunkt       | ✅/❌/– | Anmerkung |
| --- | --------------- | ------- | --------- |
| 1   | Auftrag         | ✅      | Alle Korrekturen gehen auf Befunde aus PR-4a zurück, nichts reicht darüber hinaus. |
| 2   | Korrektheit     | ✅      | Beide 🔴 sind sauber behoben. Neu ist ein 🟡: ein Force-Push in einem nicht angebundenen Repo bleibt unsichtbar (Befund 1). |
| 3   | Tests           | ✅      | Der Fehlerweg wird jetzt echt getestet (die Fakes werfen), dazu kommen die Fälle Force-Push, neuer Stand, Zustand ungültig und weitere cspell-Formen. Abgeschwächt wurde kein Test. Für Befund 1 fehlt ein Test. |
| 4   | Eingaben        | ✅      | `state.json` wird per Schema geprüft, Ungültiges wird mit Pfad abgelehnt. Der Pin ist über `parseConfig` als SHA geprüft, bevor er an git geht. |
| 5   | Sicherheit      | ✅      | Keine Secrets im Code. Die Schreib-App wird weiter nur für die Liste ihrer Installationen genutzt. Den Zustand schreibt der `GITHUB_TOKEN` auf einen eigenen Branch. Interna werden nicht öffentlich. |
| 6   | Datenschutz     | –       | Keine personenbezogenen Daten |
| 7   | Mensch im Loop  | –       | Keine KI-Ausgaben |
| 8   | Zerstörerisches | –       | Gelöscht wird nur das eigene Temp-Verzeichnis. |
| 9   | Code-Qualität   | ✅      | Trennung von Logik und Datensammlung bleibt erhalten. knip und depcruise sind sauber. |
| 10  | Abhängigkeiten  | ✅      | Keine neuen Pakete |
| 11  | Fehler          | ❌      | Befund 1: Die Meldung zum Force-Push geht in nicht angebundenen Repos verloren. Sonst wird jeder Fehler je Repo mit Kontext gemeldet. |
| 12  | Doku            | ✅      | Runbook, Plan, tasks.md, secrets.md, CHANGELOG, Protokoll und zeiten.md sind nachgezogen. Kleinigkeiten in Befund 5. |

### Zusammenfassung für den Inhaber

Die Korrekturen schließen beide Blocker aus dem ersten Review. Ein einzelnes kaputtes Repo, etwa mit fremdem Stand oder fehlerhafter `cwk.json`, wird jetzt einzeln gemeldet, und die Übersicht für alle anderen entsteht trotzdem. Die Suche nach Commits ohne PR in privaten Repos richtet sich nicht mehr nach dem Datum des Commits. Sie merkt sich, bis wohin sie geprüft hat, und meldet auch, wenn `main` neu geschrieben wurde. Übrig ist eine neue kleine Lücke: Ist ein privates Repo noch nicht angebunden, fällt die Meldung „main neu geschrieben“ unter den Tisch. Die Mail kommt in diesem Fall trotzdem, weil das Repo ohnehin als „nicht angebunden“ rot ist. Mit PR-4b solltest du ausprobieren, ob nach einem direkten Commit in `internal` genau eine Mail kommt und der nächste Lauf wieder grün ist, ob ein Repo mit kaputter `cwk.json` die anderen nicht mitreißt und ob die Erinnerung an einen offenen Sync-PR wirklich nur einmal pro Woche kommt.

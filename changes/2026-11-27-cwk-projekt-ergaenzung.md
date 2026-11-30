# Change: CWK-Konfigurationen mit optionaler Projekt-Ergänzung

> Klasse: **K** · Status: **Umgesetzt** · Stand: 2026-11-30
> Bezug: `CONSTITUTION.md` (v1.1.0), `docs/prozess/aenderungsklassen.md`, `cwk/manifest.json`, `packages/config/`, `docs/runbooks/neues-projekt.md`; Auslöser: `codeslage/quiz`, Plan 01, Schritt 1 (T-01, T-03)
> Notfall: nein

**Einstufung K:** Die Änderung betrifft zwei CWK-Dateien, die in jedes Projekt-Repo verteilt werden (`eslint.config.js`, `prettier.config.js`), und damit Pflicht-Checks der CI. Sie bringt kein neues Nutzerverhalten und keine neuen AKs. Damit ist sie mehr als M und weniger als V.

## Ziel

In Projekt-Repos sind `eslint.config.js` und `prettier.config.js` feste CWK-Dateien (`mode: exact`). Ein Projekt kann sie nicht erweitern, braucht das aber: Das Quiz (`codeslage/quiz`) nutzt Astro und braucht dafür das ESLint- und das Prettier-Plugin, ein Verbot von `innerHTML` in Browser-Skripten und Regeln für die Richtung der Imports in `src/`. Künftig lädt jede der beiden Dateien eine **optionale Projektdatei** (`eslint.project.js`, `prettier.project.js`). Die gemeinsamen Grenzwerte nach Artikel XV lassen sich dabei nicht abschwächen.

## Änderung

1. **Test zuerst** (`packages/config/test/project-extension.test.ts`, Unit, läuft mit `pnpm test`):
   - ESLint ohne Projektdatei: Verhalten wie bisher.
   - ESLint mit Projektdatei: eine zusätzliche Regel der Projektdatei greift.
   - ESLint mit Projektdatei, die `complexity` abschaltet: der Verstoß wird trotzdem gemeldet.
   - Prettier mit Projektdatei: `plugins` und `overrides` kommen an; ein abweichendes `printWidth` aus der Projektdatei wird nicht übernommen.
2. **`packages/config/eslint.config.js`:** lädt `./eslint.project.js`, wenn es neben der Datei liegt (Default-Export: Liste von Konfigurationsobjekten), und hängt sie an. Danach folgt der Block mit den Regeln nach Artikel XV, damit er immer zuletzt gilt.
3. **`packages/config/prettier.config.js`:** übernimmt aus `./prettier.project.js` nur `plugins` und `overrides`; aus den `overrides` werden die gemeinsamen Einstellungen entfernt. Die gemeinsamen Einstellungen stehen zuletzt und gelten immer.
   2a. **Nach Review:** Setzt die Projektdatei `no-restricted-syntax`, bricht das Laden mit einer Meldung ab, weil der gemeinsame Block die Regel sonst still ersetzen würde.
4. **In werkstatt selbst** ändert sich nichts: Die Dateien liegen dort in `packages/config/`, wo es keine Projektdatei gibt. Die Wurzel-Konfigurationen erweitern sie wie bisher.
5. **Doku:** `docs/runbooks/neues-projekt.md`, Abschnitt 4 (Regeln für das neue Repo): wie ein Projekt die Prüfungen ergänzt und dass es dabei nichts abschwächen darf. `CHANGELOG.md` unter „Hinzugefügt“.

Nicht Teil dieser Änderung: `.dependency-cruiser.json`, `knip.json` und `tsconfig.base.json`. Das Quiz prüft die Import-Richtungen mit `no-restricted-imports` in `eslint.project.js`; dependency-cruiser bleibt für Zyklen. `tsconfig.json` gehört schon heute dem Projekt.

## Risiko & Rückweg

- **Risiko:** Eine Projektdatei schwächt andere Regeln ab (z. B. per `ignores` oder `off` für eine Regel außerhalb von Artikel XV). Gegenmittel: Die Grenzwerte nach Artikel XV und die Regeln gegen verschluckte Fehler gelten immer; der Rest fällt im Review auf, weil die Projektdatei im Diff steht. Das Runbook nennt die Regel ausdrücklich.
- **Risiko:** Eine fehlerhafte Projektdatei lässt Lint oder Format scheitern. Das ist gewollt: Der Fehler ist sichtbar (Artikel XVI).
- **Rückweg:** PR zurücknehmen (Revert). Projekte ohne Projektdatei merken keinen Unterschied.

## Nachweis

| Prüfung                                                              | Testart                         | Ergebnis                                                                                                                   |
| -------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| ESLint ohne und mit Projektdatei, XV lässt sich nicht abschwächen    | automatisiert (Unit)            | ✅ `packages/config/test/project-extension.test.ts`, 4 Fälle (inkl. belegtes `no-restricted-syntax`); vor der Änderung rot |
| Prettier übernimmt nur `plugins` und `overrides`                     | automatisiert (Unit)            | ✅ dieselbe Datei, 3 Fälle (inkl. gemeinsame Einstellungen in `overrides`); vor der Änderung rot                           |
| werkstatt: `pnpm lint`, `pnpm format`, alle Tests grün               | automatisiert (CI)              | ✅ lokal 302 Tests, Lint (ohne lokale Worktrees), Format, Knip, Modulgrenzen; CI im PR #91                                 |
| quiz: nach dem Sync-PR greift `eslint.project.js` (in PR-1 des Quiz) | automatisiert (CI im quiz-Repo) | offen, folgt mit PR-1 des Quiz                                                                                             |

## Constitution-Kurzcheck

- II ✅ Tests vor der Änderung
- XI ✅ keine neue Abhängigkeit
- XIII ✅ macht den CWK für Projekte erweiterbar, ohne Projektannahmen im Kern
- XV ✅ Grenzwerte bleiben verbindlich und maschinell geprüft
- XVI ✅ fehlerhafte Projektdatei bricht sichtbar ab

## Review

Agent `code-reviewer`, 2026-11-30, PR #91 · Ausgabe unverändert übernommen, Abschnitt „Umsetzung“ von der schreibenden Sitzung.

Ergebnis: ✅ mergebar (keine offenen 🔴; zwei 🟡 sollten im selben PR behoben oder als Issue begründet werden)

Hinweis zum Diff: Das lokale `main` steht auf c2b21a6, PR #89 fehlt dort noch. Geprüft wurde deshalb gegen `origin/main`: 6 Dateien, +169/−1.

### Befunde

| #   | Grad | Datei:Zeile                                                                                            | Befund                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Fehlerfall                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Artikel       |
| --- | ---- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 1   | 🟡   | `packages/config/eslint.config.js:24` und `:35-41`                                                     | Der gemeinsame Block danach setzt `no-restricted-syntax` mit eigenen Optionen. Im Flat Config ersetzt ein späterer Block die Optionen einer Regel vollständig. Ein `no-restricted-syntax`, den das Projekt in `eslint.project.js` setzt, fällt deshalb ohne jede Meldung weg. Genau so würde man naheliegend das Verbot umsetzen, das das Quiz plant (`quiz/specs/01-quiz/tasks.md` T-09: `innerHTML`/`outerHTML`/`insertAdjacentHTML` in `src/client/`, `set:html` in `.astro`). | Nachgestellt: `eslint.project.js` = `[{ rules: { 'no-restricted-syntax': ['error', { selector: "AssignmentExpression > MemberExpression[property.name='innerHTML']" }] } }]`, Datei `document.body.innerHTML = "x";`. ESLint meldet nur `no-undef`, das innerHTML-Verbot greift nicht. Das Projekt hält sich für geschützt (AK-22 im Quiz), ist es aber nicht. Abhilfe: Die Projekt-Selektoren mit dem gemeinsamen Selektor zusammenführen, oder im Runbook und im Kommentar ausdrücklich sagen, dass `no-restricted-syntax` belegt ist und Projekte `no-restricted-properties` bzw. eigene Regeln nutzen müssen, dazu ein Test. | XVI, VII, XII |
| 2   | 🟡   | `packages/config/prettier.config.js:13` (Kommentar `:5-6`), Change-Seite „Ziel“ und „Änderung“ Punkt 3 | `overrides` wird ungeprüft übernommen. Mit einem Override für alle Dateien hebelt ein Projekt die gemeinsamen Einstellungen aus. Der Kommentar („die gemeinsamen Einstellungen gelten immer“) und die Change-Seite versprechen das Gegenteil. Der Test prüft nur ein `printWidth` auf oberster Ebene.                                                                                                                                                                             | Nachgestellt: `prettier.project.js` = `{ overrides: [{ files: '*', options: { printWidth: 40, singleQuote: false } }] }`. `prettier.resolveConfig` liefert `printWidth: 40, singleQuote: false`. Abhilfe: In den Overrides die gemeinsamen Schlüssel (`printWidth`, `singleQuote`, `trailingComma`, `proseWrap`) herausfiltern oder ablehnen, dazu ein Test. Alternativ Kommentar, Change-Seite und Runbook ehrlich formulieren („nur per Review geschützt“).                                                                                                                                                                    | XII, XV       |
| 3   | ⚪   | `changes/2026-11-27-cwk-projekt-ergaenzung.md`, Tabelle „Nachweis“                                     | Die Spalte „Ergebnis“ ist leer, obwohl Tests und CI grün sind (siehe unten).                                                                                                                                                                                                                                                                                                                                                                                                      | Wer die Change-Seite später liest, sieht keinen Nachweis. Ergebnisse eintragen; die Zeile zum Quiz bleibt bis PR-1 im Quiz offen.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | II, XIV       |
| 4   | ⚪   | `packages/config/test/project-extension.test.ts:16`                                                    | Die Testordner `.tmp-*` liegen im Paket. Laut `.gitignore` sind sie nicht ausgeschlossen.                                                                                                                                                                                                                                                                                                                                                                                         | Wird ein Testlauf abgebrochen, bevor `afterEach` läuft, bleibt `packages/config/test/.tmp-XXXX/` als nicht verfolgter Ordner liegen. Ein späteres `git add .` würde ihn mitnehmen. Abhilfe: `packages/config/test/.tmp-*` in `.gitignore` eintragen.                                                                                                                                                                                                                                                                                                                                                                             | XV            |

### Checkliste

| #   | Prüfpunkt       | ✅/❌/– | Anmerkung                                                                                                                                                                                                                                                                      |
| --- | --------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Auftrag         | ✅      | Der Diff deckt genau die Punkte 1–5 der Change-Seite ab. Es gibt nichts Überzähliges, `.dependency-cruiser.json`, `knip.json` und `tsconfig` bleiben wie angekündigt unberührt.                                                                                                |
| 2   | Korrektheit     | ❌      | Befund 1: `no-restricted-syntax` des Projekts wird still überschrieben. Befund 2: Die Zusage zu Prettier gilt über `overrides` nicht. Fehlt der Default-Export oder hat er die falsche Form, bricht das Laden mit einem TypeError ab. Das ist sichtbar und deshalb akzeptabel. |
| 3   | Tests           | ✅      | 5 neue Unit-Tests prüfen Verhalten (echter ESLint-Lauf und echte Prettier-Konfiguration). Insgesamt 300/300 grün. Es fehlen Tests für die Fälle aus Befund 1 und 2.                                                                                                            |
| 4   | Eingaben        | –       | Die Projektdatei ist Code im eigenen Repo und keine Eingabe von außen.                                                                                                                                                                                                         |
| 5   | Sicherheit      | ✅      | Keine Secrets, keine internen Daten im öffentlichen Repo. Das Runbook nennt nur Dateinamen.                                                                                                                                                                                    |
| 6   | Datenschutz     | –       | Nicht betroffen.                                                                                                                                                                                                                                                               |
| 7   | Mensch im Loop  | –       | Keine KI-Ausgabe.                                                                                                                                                                                                                                                              |
| 8   | Zerstörerisches | –       | Nichts.                                                                                                                                                                                                                                                                        |
| 9   | Code-Qualität   | ✅      | Wenige, gut lesbare Zeilen. Die Kommentare erklären das Warum, nur der Kommentar in `prettier.config.js:5-6` stimmt nicht ganz (Befund 2). Knip und depcruise sind grün.                                                                                                       |
| 10  | Abhängigkeiten  | ✅      | Kein neues Paket, nur `node:`-Module. `import.meta.dirname` passt zu `engines.node >=24`.                                                                                                                                                                                      |
| 11  | Fehler          | ❌      | Befund 1: Eine Projektregel verschwindet ohne Warnung. Eine fehlerhafte Projektdatei bricht dagegen sichtbar ab, wie gewollt.                                                                                                                                                  |
| 12  | Doku            | ✅      | Runbook `neues-projekt.md` Abschnitt 4 und `CHANGELOG.md` sind ergänzt, der Stand im Runbook ist aktualisiert. Inhaltlich ungenau sind die Stellen aus Befund 1 und 2.                                                                                                         |

Ausgeführt (lokal auf dem Branch): `pnpm test` 300/300 grün; `pnpm typecheck`, `pnpm knip`, `pnpm format`, `pnpm spellcheck`, `pnpm depcruise` und `pnpm spec-check` grün. `pnpm lint` bricht lokal ab, weil ein Worktree unter `.claude/worktrees/gracious-wright-c9e043/` ohne `node_modules` mitgeprüft wird. Das passiert genauso auf `origin/main` und hat mit dem PR nichts zu tun. Ohne `.claude/**` ist Lint grün. In der PR-CI sind alle Code- und Regel-Checks grün, „Image“ und „Webseite“ liefen zum Zeitpunkt der Prüfung noch.

### Zusammenfassung für den Inhaber

Die Änderung erlaubt Projekt-Repos wie dem Quiz, die gemeinsamen Prüfregeln für Codestil und Formatierung um eigene Regeln zu ergänzen, etwa für Astro oder ein Verbot von unsicherem HTML. Die Grenzwerte für Komplexität und Größe bleiben dabei fest, und das ist durch Tests belegt. Es gibt zwei Lücken. Erstens: Wenn das Quiz sein geplantes HTML-Verbot auf dem naheliegendsten Weg einbaut, wird es von der gemeinsamen Regel ohne jede Meldung überschrieben, und das Verbot wirkt nicht. Zweitens: Bei der Formatierung kann ein Projekt die gemeinsamen Einstellungen über einen Umweg doch ändern, obwohl die Change-Seite das Gegenteil sagt. In werkstatt selbst ändert sich nichts. Prüfen solltest du im Quiz nach dem Sync, ob eine absichtlich falsche Testdatei mit `innerHTML` in `src/client/` wirklich als Fehler gemeldet wird.

### Umsetzung

| #   | Entscheidung                                                                                                                                                                                                                                                                                   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | behoben: Setzt `eslint.project.js` `no-restricted-syntax`, bricht das Laden mit Hinweis auf `no-restricted-properties`/`no-restricted-imports` ab; Test; Runbook nennt die Regel. Das Quiz setzt das `innerHTML`-Verbot mit `no-restricted-properties` um, die Gegenprobe folgt in seinem PR-1 |
| 2   | behoben: gemeinsame Schlüssel werden aus `overrides` entfernt; Test                                                                                                                                                                                                                            |
| 3   | behoben: Nachweis eingetragen                                                                                                                                                                                                                                                                  |
| 4   | behoben: `packages/config/test/.tmp-*/` in `.gitignore`                                                                                                                                                                                                                                        |

## Zeiten

| Datum      | Von   | Bis   | Art    | Was                                              |
| ---------- | ----- | ----- | ------ | ------------------------------------------------ |
| 2026-11-27 | 22:14 | 22:15 | Arbeit | Einlesen, Change-Seite, Branch                   |
| 2026-11-30 | 09:47 | 09:49 | Arbeit | Test, Änderung, Runbook, Changelog, Checks, PR   |
| 2026-11-30 | 09:51 | 09:54 | Arbeit | Review-Befunde 1–4 umgesetzt, Review eingetragen |

Zwischen 09:49 und 09:51 lief die Arbeit am Quiz (PR-1), sie zählt dort. Die Freigabe kam nach einer Pause über das Wochenende; sie zählt nicht als Wartezeit (Pausen zählen nicht, `zeiten.md`-Methode).

## Freigabe

Freigegeben durch den Inhaber am: 2026-11-30 („Ja, freigegeben“)

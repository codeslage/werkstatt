# Change: Dependabot fasst in Projekt-Repos keine CWK-Dateien an

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-13
> Bezug: `CONSTITUTION.md` (v1.1.0), `docs/prozess/aenderungsklassen.md`, `cwk/manifest.json`, `docs/runbooks/neues-projekt.md`; Auslöser: rote Dependabot-PRs `actions/setup-node` 7.1.0 → 7.2.0 in sechs Projekt-Repos
> Notfall: nein

**Einstufung K:** Die Änderung betrifft die Dependabot-Konfiguration der Projektvorlage und aller bestehenden Projekt-Repos, also Pflicht-Abläufe der CI in mehreren Repos. Sie bringt weder neues Nutzerverhalten noch neue AKs. Damit ist sie mehr als M und weniger als V.

## Ziel

Dependabot öffnet in jedem Projekt-Repo PRs für GitHub Actions in `.github/workflows/ci.yml` und `.github/actions/setup/`. Das sind CWK-Dateien, die nur per Sync aus `werkstatt` geändert werden dürfen. `cwk check` lehnt diese PRs deshalb ab, so wie es vorgesehen ist. Seit dem 7.12. sind dadurch zwölf PRs rot, je zwei in `platform`, `quiz`, `internal`, `project-template`, `cwk-sample` und `cwk-sample-no-code`, und der Inhaber bekommt bei jedem Lauf eine Mail. Künftig aktualisiert Dependabot CWK-Dateien nur in `werkstatt`. In die Projekte kommt das Update dann per Sync. Eigene Workflows eines Projekts, etwa `status.yml` in `platform`, bleiben unter Dependabot.

## Änderung

1. **`.github/dependabot.yml` in `codeslage/project-template`**, Eintrag `github-actions`: `exclude-paths` für die CWK-Dateien unter `.github` laut `cwk/manifest.json`. Kommentar: Updates kommen per Sync.
   ```yaml
   exclude-paths:
     - '.github/workflows/ci.yml'
     - '.github/actions/setup/**'
     - '.github/actions/cwk-source/**'
   ```
   Laut GitHub-Doku gelten die Muster relativ zum `directory` des Eintrags. Deshalb wird aus `directories: ['/', '/.github/actions/*']` ein einfaches `directory: /`. Der zweite Pfad entfällt, weil unter `.github/actions/` in allen Repos heute nur die beiden CWK-Actions liegen. Bekommt ein Projekt später eine eigene Composite-Action, erhält sie einen eigenen Eintrag.
2. **Dieselbe Änderung in den bestehenden Repos** `quiz`, `platform`, `internal`, `cwk-sample` und `cwk-sample-no-code`, je ein PR der Klasse M mit Verweis auf diese Seite. Die Datei `dependabot.yml` gehört dem Projekt und ist keine CWK-Datei, deshalb läuft sie nicht über den Sync.
3. **Die zwölf roten PRs** mit Hinweis auf diese Seite schließen. Das geschieht erst nach Freigabe durch den Inhaber, weil es fremde PRs sind.
4. **In `werkstatt`** bleibt Dependabot für GitHub Actions unverändert. `.github/actions/setup` und `cwk-source` stammen direkt aus `.github/` von werkstatt, Dependabot pflegt sie dort. **Ausnahme `ci.yml`** (nach Review, Befund 1): Die Projekt-`ci.yml` kommt aus `cwk/files/.github/workflows/ci.yml`. Diesen Pfad sieht Dependabot nicht, dort stehen aber `actions/checkout` und `actions/setup-node`. Deshalb:
5. **Test zuerst** (`tools/cwk/test/action-pins.test.ts`, läuft mit `pnpm test`): Jede gepinnte Action in einer CWK-Quelle unter `cwk/files/.github/` muss in `.github/` von werkstatt genau einen Pin haben, und zwar denselben. Ein Dependabot-PR in werkstatt, der `checkout` oder `setup-node` hebt, wird dadurch rot, bis die Quelle mitgezogen ist. Die Sitzung, die den Dependabot-PR prüft, ergänzt dann einen Commit an `cwk/files/.github/workflows/ci.yml`. So kommen Updates und Sicherheits-Updates trotzdem per Sync in die Projekte, und eine Lücke fällt sofort auf. #106 und #108 (setup-node 7.2.0) werden so behandelt. Das ist zugleich der Nachtrag zu AK-29 aus 04 für das Ökosystem `github-actions`.
6. **Doku:** `docs/runbooks/neues-projekt.md` bekommt bei den CWK-Dateien einen Satz dazu, dass Dependabot keine CWK-Dateien ändert, Updates aus werkstatt per Sync kommen und der Test die Quelle unter `cwk/files/` mitzieht. Dazu ein Eintrag in `CHANGELOG.md` unter „Geändert“.

## Risiko & Rückweg

- **Risiko:** `exclude-paths` greift beim Ökosystem `github-actions` nicht, die Doku sagt dazu nichts. Dann öffnet Dependabot weiter PRs, die rot werden. **Gegenmittel:** Der Nachweis unten prüft das am ersten Dependabot-Lauf nach der Änderung. Greift die Option nicht, entfällt der Eintrag `github-actions` in den Projekt-Repos ganz, außer in `platform`, das eigene Workflows hat. Dort gilt dann `ignore` je Action, die in `setup` vorkommt (`actions/setup-node`, `pnpm/action-setup`). Diese Ausweichlösung stimme ich vorher mit dem Inhaber ab.
- **Risiko:** Ein Projekt schreibt eigene Actions in den Projektblock von `ci.yml`. Diese bekommen dann keine Dependabot-Updates mehr. Das ist akzeptiert: Es gibt heute keinen solchen Fall, und die Datei wird per Sync ohnehin regelmäßig überschrieben.
- **Rückweg:** Die PRs in den Repos zurücknehmen (Revert). Dann öffnet Dependabot wieder PRs wie bisher.

## Nachweis

| Prüfung                                                                                                             | Testart                        | Ergebnis                                                                                   |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------ |
| Konfiguration gültig: Dependabot meldet nach dem Merge keinen Konfigurationsfehler (Lauf „Dependabot Updates“ grün) | manuell (Actions-Lauf je Repo) |                                                                                            |
| Kein neuer Dependabot-PR für `ci.yml` oder `.github/actions/setup` in den sechs Repos beim nächsten Lauf            | manuell (`gh pr list` je Repo) |                                                                                            |
| `platform`: eigene Workflows weiter unter Dependabot (Lauf listet `status.yml`, `sync.yml`, `history.yml`)          | manuell (Lauf-Log)             |                                                                                            |
| CI der sechs PRs grün (`ci-ok`)                                                                                     | automatisiert (CI)             |                                                                                            |
| werkstatt: `pnpm lint`, `pnpm format`, `pnpm spellcheck` grün                                                       | automatisiert (CI)             |                                                                                            |
| Pins in `cwk/files/.github/workflows/ci.yml` gleich denen in `.github/` von werkstatt                               | automatisiert (Unit)           | ✅ `action-pins.test.ts`, 2 Fälle grün; Gegenprobe mit geändertem Pin für `setup-node` rot |
| Dependabot-PR in werkstatt für `setup-node` (#106) wird rot, bis `cwk/files` mitgezogen ist; danach grün            | automatisiert (CI am PR)       |                                                                                            |

Für die Dependabot-Konfiguration selbst gibt es keinen sinnvollen automatisierten Test vor der Änderung. Ihre Wirkung zeigt sich erst am echten Lauf bei GitHub, deshalb ist der Nachweis dort manuell (Constitution II). Die Lücke aus dem Review deckt der Unit-Test ab.

## Constitution-Kurzcheck

- **II** ✅ Nachweis manuell am echten Lauf, begründet; Unit-Test für die Pins, vor der Änderung als Gegenprobe rot.
- **VII** ✅ Sicherheits-Updates der Actions kommen weiter automatisch an, über werkstatt und den Sync.
- **XI** ✅ Updates laufen weiter automatisch per PR, für CWK-Dateien über `werkstatt` und den Sync.
- **XV** ✅ Nur Konfiguration und ein kurzer Test.
- **XVI** ✅ Die Mails bleiben echten Fehlern vorbehalten.

## Review

Ergebnis des Agents `code-reviewer` vom 2026-12-13, unverändert eingefügt (Überschriften eine Ebene tiefer), mit Nachtrag zur Umsetzung.

#### Review: feature/dependabot-actions-projekte (codeslage/werkstatt#111) · Change `2026-12-13-dependabot-cwk-dateien` (Klasse K) · mit project-template#16, quiz#27, platform#12, internal#9, cwk-sample#44, cwk-sample-no-code#12

Ergebnis: ❌ nicht mergebar (offene 🔴)

#### Befunde

| #   | Grad | Datei:Zeile                                                                                                                                                                                                                | Befund                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Fehlerfall                                                                                                                                                                                                                                                                                                                                                                                                      | Artikel                                        |
| --- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 1   | 🔴   | `changes/2026-12-13-dependabot-cwk-dateien.md:11` und `:25`; Quelle `cwk/files/.github/workflows/ci.yml:32,34`; `.github/dependabot.yml` (werkstatt, Eintrag `github-actions`: `directories: ['/', '/.github/actions/*']`) | Die Change-Seite sagt, Dependabot aktualisiere CWK-Dateien künftig in `werkstatt` und der Sync bringe die Updates in die Projekte. Für `ci.yml` stimmt das nicht. Die Projekt-`ci.yml` wird aus `cwk/files/.github/workflows/ci.yml` erzeugt, und dieser Pfad liegt außerhalb der Verzeichnisse, die Dependabot in werkstatt prüft. Dort stehen im Job `ci-ok` aber `actions/checkout` v7.0.1 und `actions/setup-node` v7.1.0. Beleg: werkstatt#106 („setup-node 7.1.0 → 7.2.0“) ändert nur `.github/workflows/ci.yml` und `cwk-rules.yml`, nicht `cwk/files/.github/workflows/ci.yml`. | Nach dem Merge der sechs PRs schließt man quiz#25 (setup-node 7.2.0 in `ci.yml`) und mergt werkstatt#106. Beim nächsten Sync bleibt `ci.yml` in allen Projekten trotzdem auf setup-node 7.1.0. Für die Actions in der Projekt-`ci.yml` kommen dann weder Versions- noch Sicherheits-Updates an, weder im Projekt (wegen `exclude-paths`) noch in werkstatt (Pfad nicht erfasst). Die Lücke fällt niemandem auf. | VII (Sicherheits-Updates automatisch), XI, XII |
| 2   | 🟡   | `CHANGELOG.md` (neuer Eintrag 2026-12-13); `docs/runbooks/neues-projekt.md:48`                                                                                                                                             | Changelog und Runbook versprechen dasselbe wie Befund 1: „Updates dafür kommen aus werkstatt per Sync“. Für `ci.yml` stimmt das heute nicht. Beide Texte müssen zur Lösung von Befund 1 passen.                                                                                                                                                                                                                                                                                                                                                                                         | Wer das Runbook liest, verlässt sich darauf, dass die Actions in `ci.yml` aktuell bleiben. Das tun sie nicht.                                                                                                                                                                                                                                                                                                   | XII                                            |
| 3   | ⚪   | Change-Seite, Abschnitt „Nachweis“, Zeile „CI der sechs PRs grün (`ci-ok`)“                                                                                                                                                | Zum Zeitpunkt des Reviews liefen bei project-template#16, quiz#27, internal#9, cwk-sample#44 und cwk-sample-no-code#12 noch Jobs. Grün ist bisher nur platform#12 (`ci-ok` pass). In werkstatt#111 standen „Image“ und „Webseite“ ebenfalls noch aus.                                                                                                                                                                                                                                                                                                                                   | Vor dem Merge das Ergebnis eintragen, sonst fehlt der Nachweis für die automatisierte Zeile.                                                                                                                                                                                                                                                                                                                    | II                                             |

Mögliche Abhilfe für Befund 1 (Entscheidung bei der schreibenden Sitzung): In werkstatt einen Dependabot-Eintrag ergänzen, der `cwk/files/.github/workflows/ci.yml` erfasst, und das am ersten Lauf nachweisen (neue Zeile im Nachweis). Alternativ: Ein werkstatt-Test prüft, dass die Action-Pins in `cwk/files/.github/workflows/ci.yml` mit denen in `.github/workflows/` übereinstimmen. Dann fällt bei jedem Dependabot-PR in werkstatt auf, dass die Quelle nachgezogen werden muss. In beiden Fällen muss die Change-Seite den Pfad nennen, und Punkt 4 („#106 kommt per Sync in die Projekte“) muss korrigiert werden.

#### Checkliste

| #   | Prüfpunkt       | ✅/❌/– | Anmerkung                                                                                                                                                                                                                                        |
| --- | --------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Auftrag         | ✅      | Die Diffs entsprechen genau den Punkten 1, 2 und 5 der Change-Seite. Alle sechs Repo-PRs ändern nur den Eintrag `github-actions` in `.github/dependabot.yml`, identisch. In werkstatt kommen nur Change-Seite, Runbook-Satz und Changelog dazu.  |
| 2   | Korrektheit     | ❌      | Befund 1: Das Ziel „Updates kommen per Sync“ wird für `ci.yml` nicht erreicht. Ob `exclude-paths` beim Ökosystem `github-actions` greift, lässt sich vor dem Merge nicht belegen. Die Change-Seite nennt das als Risiko und hat ein Gegenmittel. |
| 3   | Tests           | ✅      | Reine Konfiguration. Der manuelle Nachweis am echten Lauf ist begründet. Die Nachweis-Zeilen sind noch leer (Befund 3), und für Befund 1 fehlt eine Zeile.                                                                                       |
| 4   | Eingaben        | –       | keine Systemgrenze                                                                                                                                                                                                                               |
| 5   | Sicherheit      | ❌      | Befund 1: Für die Actions in der Projekt-`ci.yml` gibt es keine automatischen Sicherheits-Updates mehr. Keine Secrets im Diff.                                                                                                                   |
| 6   | Datenschutz     | –       | keine personenbezogenen Daten                                                                                                                                                                                                                    |
| 7   | Mensch im Loop  | –       | keine KI-Ausgaben an Dritte. Die zwölf fremden PRs werden laut Seite erst nach Freigabe geschlossen.                                                                                                                                             |
| 8   | Zerstörerisches | ✅      | Nichts wird gelöscht. Das Schließen der PRs ist an die Freigabe des Inhabers gebunden.                                                                                                                                                           |
| 9   | Code-Qualität   | ✅      | Kein Code. Der Kommentar in `dependabot.yml` erklärt das Warum.                                                                                                                                                                                  |
| 10  | Abhängigkeiten  | –       | keine neuen Pakete                                                                                                                                                                                                                               |
| 11  | Fehler          | ✅      | Ziel ist, Fehlalarm-Mails abzustellen. Echte CI-Fehler bleiben sichtbar.                                                                                                                                                                         |
| 12  | Doku            | ❌      | Runbook und Changelog sind im PR, beschreiben aber den Update-Weg für `ci.yml` falsch (Befund 2). Der Review-Abschnitt der Change-Seite ist noch leer, das wird mit diesem Review gefüllt.                                                       |

CI werkstatt#111: Lint, Format, Rechtschreibung, Typecheck, Tests, Knip, Secret-Scan und Spec-Check sind grün. „Image (Compose + Smoke)“ und „Webseite (E2E + Lighthouse)“ liefen zum Zeitpunkt des Reviews noch.

#### Zusammenfassung für den Inhaber

Die Änderung soll verhindern, dass Dependabot in den Projekt-Repos PRs für Werkzeugkasten-Dateien öffnet, die dann absichtlich rot werden und Ihnen Mails schicken. Das Abstellen der Fehlalarme ist sauber umgesetzt, in allen sechs Repos gleich. Es gibt aber eine Lücke: Die Vorlage für die CI-Datei der Projekte liegt in werkstatt an einer Stelle, die Dependabot dort nicht ansieht. Nach dieser Änderung würde zwei der dort genutzten Bausteine also niemand mehr aktualisieren, auch bei Sicherheitslücken nicht, und das fiele nicht auf. Bitte vor dem Merge schließen lassen. Nach dem Merge sollten Sie beim nächsten Dependabot-Lauf prüfen, dass in den Projekten keine neuen roten PRs für die CI-Datei kommen und dass in werkstatt ein Update-PR auch die CI-Vorlage der Projekte enthält.

#### Nachtrag zur Umsetzung

- **Befund 1 (🔴) behoben:** Es wurde die zweite Abhilfe gewählt, ein Test statt eines weiteren Dependabot-Eintrags. Ob Dependabot Workflows unter `cwk/files/.github/workflows/` überhaupt findet, ist nicht belegt. Der Test `tools/cwk/test/action-pins.test.ts` greift dagegen sicher. Jede gepinnte Action in einer CWK-Quelle unter `cwk/files/.github/` muss in `.github/` von werkstatt genau einen Pin haben, und zwar denselben. Gegenprobe: Mit geändertem Pin für `setup-node` ist der Test rot. Punkt 4 der Seite ist korrigiert, Punkt 5 und die Nachweis-Zeilen sind neu.
- **Befund 2 (🟡) behoben:** Runbook und Changelog nennen den Weg über den Test und die Quelle unter `cwk/files/`.
- **Befund 3 (⚪):** Die Ergebnisse der CI werden vor dem Merge in den Nachweis eingetragen.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-13 (im Chat: „Ja, freigegeben“)

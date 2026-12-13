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
4. **In `werkstatt`** bleibt Dependabot für GitHub Actions unverändert. #106 und #108 (setup-node 7.2.0) werden dort geprüft und gemergt und kommen per Sync in die Projekte. Das ist zugleich der Nachtrag zu AK-29 aus 04 für das Ökosystem `github-actions`.
5. **Doku:** `docs/runbooks/neues-projekt.md` bekommt bei den CWK-Dateien einen Satz: „Dependabot ändert keine CWK-Dateien, Updates kommen per Sync.“ Dazu ein Eintrag in `CHANGELOG.md` unter „Geändert“.

## Risiko & Rückweg

- **Risiko:** `exclude-paths` greift beim Ökosystem `github-actions` nicht, die Doku sagt dazu nichts. Dann öffnet Dependabot weiter PRs, die rot werden. **Gegenmittel:** Der Nachweis unten prüft das am ersten Dependabot-Lauf nach der Änderung. Greift die Option nicht, entfällt der Eintrag `github-actions` in den Projekt-Repos ganz, außer in `platform`, das eigene Workflows hat. Dort gilt dann `ignore` je Action, die in `setup` vorkommt (`actions/setup-node`, `pnpm/action-setup`). Diese Ausweichlösung stimme ich vorher mit dem Inhaber ab.
- **Risiko:** Ein Projekt schreibt eigene Actions in den Projektblock von `ci.yml`. Diese bekommen dann keine Dependabot-Updates mehr. Das ist akzeptiert: Es gibt heute keinen solchen Fall, und die Datei wird per Sync ohnehin regelmäßig überschrieben.
- **Rückweg:** Die PRs in den Repos zurücknehmen (Revert). Dann öffnet Dependabot wieder PRs wie bisher.

## Nachweis

| Prüfung                                                                                                             | Testart                        | Ergebnis |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------ | -------- |
| Konfiguration gültig: Dependabot meldet nach dem Merge keinen Konfigurationsfehler (Lauf „Dependabot Updates“ grün) | manuell (Actions-Lauf je Repo) |          |
| Kein neuer Dependabot-PR für `ci.yml` oder `.github/actions/setup` in den sechs Repos beim nächsten Lauf            | manuell (`gh pr list` je Repo) |          |
| `platform`: eigene Workflows weiter unter Dependabot (Lauf listet `status.yml`, `sync.yml`, `history.yml`)          | manuell (Lauf-Log)             |          |
| CI der sechs PRs grün (`ci-ok`)                                                                                     | automatisiert (CI)             |          |
| werkstatt: `pnpm lint`, `pnpm format`, `pnpm spellcheck` grün                                                       | automatisiert (CI)             |          |

Für Dependabot-Konfigurationen gibt es keinen sinnvollen automatisierten Test vor der Änderung. Ihre Wirkung zeigt sich erst am echten Lauf bei GitHub, deshalb ist der Nachweis manuell (Constitution II).

## Constitution-Kurzcheck

- **II** ✅ Nachweis manuell am echten Lauf, begründet.
- **XI** ✅ Updates laufen weiter automatisch per PR, für CWK-Dateien über `werkstatt` und den Sync.
- **XV** ✅ Kein Code, nur Konfiguration.
- **XVI** ✅ Die Mails bleiben echten Fehlern vorbehalten.

## Review

Ergebnis des Agents `code-reviewer` (unverändert eingefügt).

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-13 (im Chat: „Ja, freigegeben“)

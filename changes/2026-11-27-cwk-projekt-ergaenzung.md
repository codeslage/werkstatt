# Change: CWK-Konfigurationen mit optionaler Projekt-Ergänzung

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-11-30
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
3. **`packages/config/prettier.config.js`:** übernimmt aus `./prettier.project.js` nur `plugins` und `overrides`. Die gemeinsamen Einstellungen stehen zuletzt und gelten immer.
4. **In werkstatt selbst** ändert sich nichts: Die Dateien liegen dort in `packages/config/`, wo es keine Projektdatei gibt. Die Wurzel-Konfigurationen erweitern sie wie bisher.
5. **Doku:** `docs/runbooks/neues-projekt.md`, Abschnitt 4 (Regeln für das neue Repo): wie ein Projekt die Prüfungen ergänzt und dass es dabei nichts abschwächen darf. `CHANGELOG.md` unter „Hinzugefügt“.

Nicht Teil dieser Änderung: `.dependency-cruiser.json`, `knip.json` und `tsconfig.base.json`. Das Quiz prüft die Import-Richtungen mit `no-restricted-imports` in `eslint.project.js`; dependency-cruiser bleibt für Zyklen. `tsconfig.json` gehört schon heute dem Projekt.

## Risiko & Rückweg

- **Risiko:** Eine Projektdatei schwächt andere Regeln ab (z. B. per `ignores` oder `off` für eine Regel außerhalb von Artikel XV). Gegenmittel: Die Grenzwerte nach Artikel XV und die Regeln gegen verschluckte Fehler gelten immer; der Rest fällt im Review auf, weil die Projektdatei im Diff steht. Das Runbook nennt die Regel ausdrücklich.
- **Risiko:** Eine fehlerhafte Projektdatei lässt Lint oder Format scheitern. Das ist gewollt: Der Fehler ist sichtbar (Artikel XVI).
- **Rückweg:** PR zurücknehmen (Revert). Projekte ohne Projektdatei merken keinen Unterschied.

## Nachweis

| Prüfung                                                              | Testart                         | Ergebnis |
| -------------------------------------------------------------------- | ------------------------------- | -------- |
| ESLint ohne und mit Projektdatei, XV lässt sich nicht abschwächen    | automatisiert (Unit)            |          |
| Prettier übernimmt nur `plugins` und `overrides`                     | automatisiert (Unit)            |          |
| werkstatt: `pnpm lint`, `pnpm format`, alle Tests grün               | automatisiert (CI)              |          |
| quiz: nach dem Sync-PR greift `eslint.project.js` (in PR-1 des Quiz) | automatisiert (CI im quiz-Repo) |          |

## Constitution-Kurzcheck

- II ✅ Tests vor der Änderung
- XI ✅ keine neue Abhängigkeit
- XIII ✅ macht den CWK für Projekte erweiterbar, ohne Projektannahmen im Kern
- XV ✅ Grenzwerte bleiben verbindlich und maschinell geprüft
- XVI ✅ fehlerhafte Projektdatei bricht sichtbar ab

## Review

## Zeiten

| Datum      | Von   | Bis   | Art    | Was                                            |
| ---------- | ----- | ----- | ------ | ---------------------------------------------- |
| 2026-11-27 | 22:14 | 22:15 | Arbeit | Einlesen, Change-Seite, Branch                 |
| 2026-11-30 | 09:47 | 09:51 | Arbeit | Test, Änderung, Runbook, Changelog, Checks, PR |

Die Freigabe kam nach einer Pause über das Wochenende; sie zählt nicht als Wartezeit (Pausen zählen nicht, `zeiten.md`-Methode).

## Freigabe

Freigegeben durch den Inhaber am: 2026-11-30 („Ja, freigegeben“)

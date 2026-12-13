# Runbook: Neues Projekt-Repo anlegen

> Stand: 2026-11-30 (Abschnitt 4: Projekt-Ergänzung für ESLint und Prettier) · Bezug: `specs/05-projekt-plattform/` (AK-1, AK-4, AK-6, AK-27), Plan 05 Schritt 2, ADR 0011, `platform-setup.md`
> Wer: der Inhaber, lokal in einem Checkout von `werkstatt` auf aktuellem `main`

## 1. Voraussetzungen

- `gh` ist mit dem Konto des Inhabers angemeldet, mit den Rechten `repo`, `workflow` und `admin:org` (sonst: `gh auth refresh -s admin:org`).
- `.sperrliste` liegt im Checkout (gitignored, Inhalt aus dem Passwortmanager). Ohne sie bricht `cwk new` vor dem ersten Schritt ab.
- Das Team `maintainers` gibt es (`platform-setup.md`, Abschnitt Team), ebenso die Vorlage `codeslage/project-template`.

## 2. Anlegen

```bash
pnpm cwk new <name>
```

Varianten:

| Aufruf                          | Repo                                                            |
| ------------------------------- | --------------------------------------------------------------- |
| `pnpm cwk new <name>`           | öffentlich, mit Code                                            |
| `pnpm cwk new <name> --no-code` | „ohne Code“: Code-Teil des CWK und Beispiel-App werden entfernt |
| `pnpm cwk new <name> --private` | privat: ohne Rulesets und ohne Schreib-App (GitHub Free, P1)    |

Der Name besteht aus Kleinbuchstaben, Ziffern und Bindestrichen. `werkstatt`, `project-template` und `internal` sind vergeben. `platform` entsteht selbst mit `cwk new platform --private --no-code` (Plan 05, T-16); danach lehnt GitHub den Namen ab, weil es das Repo gibt.

`cwk new` macht nacheinander:

1. Repo aus der Vorlage anlegen und warten, bis der Inhalt da ist.
2. Secret `PUBLIC_BLOCKLIST` aus `.sperrliste` setzen, vor dem ersten Push, für Actions und für Dependabot. Sonst wäre der erste Scan rot, und Läufe von Dependabot sehen nur Dependabot-Secrets.
3. Dem Team `maintainers` Schreibrecht geben, damit GitHub es als Code-Owner anerkennt.
4. Klonen, bei `--no-code` den Code-Teil des CWK und die Beispiel-App (`src/`, `tsconfig.json`, `Dockerfile`, `.dockerignore`) entfernen. `cwk.json` bekommt `"code"` und keinen Eintrag `docs`, dann gilt der Standard nach Sichtbarkeit (öffentlich → `public`, privat → `internal`). Danach einen Commit auf `main` pushen, der startet die erste CI.
5. Nur öffentlich: Rulesets `main-checks` und `main-approval` setzen und das Repo in die Installation der Schreib-App `codeslage-cwk` aufnehmen.
6. Das Datum der Sperrliste in `platform/blocklist-status.json` eintragen.

Fehlen die Schreib-App oder `platform` noch, meldet `cwk new` einen Hinweis und macht weiter. Nachgezogen wird das mit T-45. Jeder andere Fehler bricht mit dem Befehl und der Meldung von `gh` ab.

## 3. Prüfen

- Der erste CI-Lauf auf `main` ist grün: Actions → CI, alle Jobs unter „Regeln / …“ und bei Code „Code / …“ sowie `ci-ok`.
- Öffentlich: „Regeln / Repo-Einstellungen“ ist grün. Damit sind beide Rulesets, `ci-ok` aus GitHub Actions und das Team als Code-Owner nachgewiesen.
- Privat: „Repo-Einstellungen“ ist grün mit dem Hinweis „privat, ohne Schutz“.

## 4. Regeln für das neue Repo

- **Secrets für Deployments nur in Environments, die auf `main` beschränkt sind** (Settings → Environments → Deployment branches: `main`). Repo-Secrets stehen jedem Workflow offen, auch dem eines PR-Branches.
- CWK-Dateien (Liste in `cwk/manifest.json`) werden im Projekt nicht geändert, außer im Projektblock. Änderungen gehören nach `werkstatt`, sie kommen dann per Sync-PR. Auch Dependabot ändert keine CWK-Dateien: `dependabot.yml` der Vorlage nimmt sie per `exclude-paths` aus. Updates dafür pflegt Dependabot in `werkstatt`, sie kommen per Sync. Für `ci.yml` liegt die Quelle unter `cwk/files/`, die Dependabot nicht sieht; der Test `action-pins.test.ts` wird deshalb bei jedem Action-Update rot, bis die Quelle mitgezogen ist.
- **Prüfungen ergänzen:** Braucht ein Projekt zusätzliche ESLint- oder Prettier-Einstellungen (z. B. Plugins für Astro, eigene Verbote), legt es `eslint.project.js` (Default-Export: Liste von Konfigurationsobjekten) bzw. `prettier.project.js` (nur `plugins` und `overrides`) neben die CWK-Dateien. Die Grenzwerte nach Artikel XV und die gemeinsamen Prettier-Einstellungen gelten immer, auch in `overrides`. `no-restricted-syntax` ist im CWK belegt; setzt die Projektdatei die Regel, bricht Lint mit einer Meldung ab. Eigene Verbote gehen über `no-restricted-properties`, `no-restricted-imports` oder ein Plugin. Andere gemeinsame Regeln abzuschalten ist nicht erlaubt; das prüft das Review.
- Private Repos bekommen keinen automatischen Sync. Der Inhaber rollt neue CWK-Stände selbst aus (Schritt 3, `cwk sync --private`).
- **Claude GitHub App:** Sie ist nur für ausgewählte Repos installiert, damit sie `platform` nicht erreicht (`platform-setup.md`, P1 c). Soll eine Cloud-Sitzung im neuen Repo arbeiten, nimmt der Inhaber es dort in die Auswahl auf.

## 5. Wenn etwas schiefgeht

- **Abbruch mittendrin:** Das Repo existiert dann teilweise eingerichtet. Ein zweiter Aufruf mit demselben Namen scheitert schon beim Anlegen. Die fehlenden Schritte aus Abschnitt 2 lassen sich einzeln nachholen. Soll das Repo stattdessen weg, ist das eine zerstörerische Aktion: Löschen nur nach ausdrücklicher Freigabe (Constitution V).
- **Erster Scan rot wegen fehlender Sperrliste:** `pnpm cwk secrets` setzt sie in allen Repos neu, danach den Lauf neu starten.
- **Nur Dependabot-PRs im Scan rot** („Sperrliste fehlt“): Das Dependabot-Secret fehlt. `pnpm cwk secrets` setzt beide, danach im PR `@dependabot recreate` oder den Lauf neu starten.

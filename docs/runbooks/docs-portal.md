# Runbook: Docs-Portal

> Stand: 2026-12-13 (Plan 05 Schritt 5: Gerüst und Einsammeln in PR-5a, Veröffentlichung mit PR-5b) · Bezug: ADR 0013, `specs/05-projekt-plattform/plan.md` (Schritt 5), AK-11, AK-14, AK-15

## 1. Aufbau

- `apps/docs` ist das Portal: eine statische Site mit Astro Starlight, Suche über Pagefind, Sitemap. Die App enthält keinen eigenen Inhalt. Sie baut, was in `DOCS_CONTENT_DIR` liegt (Standard `apps/docs/content/`, gitignored).
- `cwk collect` füllt diesen Ordner. Es nimmt aus `werkstatt` und jedem Projekt-Repo der Lese-App das `README.md` als Startseite des Repos und alle Markdown-Dateien unter `docs/` und `specs/`. Dazu kommt eine Startseite mit einem Verweis je Repo. Den Titel einer Seite liefert ihre erste Überschrift.
- Welche Site ein Repo bekommt, steht in `docs` seiner `cwk.json`:

| `docs`                 | öffentliche Site                  | interne Site |
| ---------------------- | --------------------------------- | ------------ |
| `public`               | ja                                | ja           |
| `internal`             | nein                              | ja           |
| `none`                 | nein                              | nein         |
| fehlt, Repo öffentlich | ja (Standard `public`)            | ja           |
| fehlt, Repo privat     | nein (Standard `internal`, AK-14) | ja           |

- Für die öffentliche Site läuft nach dem Einsammeln der Öffentlich-Scan (`tools/public-scan`, Modus `dir`, Sperrliste Pflicht). Er prüft eine flache Kopie aller Seiten, weil gitleaks Pfade wie `node_modules` oder `vendor/bundle` von sich aus auslässt, das Portal sie aber veröffentlichen würde. Inline-Ausnahmen (`gitleaks:allow`) im eingesammelten Inhalt zählen nicht (`--ignore-allow`). Ein Fund bricht ab (AK-15). Die Meldung nennt keinen Inhalt; Details zeigt nur ein lokaler Lauf von `public-scan` mit `--report`.
- Bricht `cwk collect` ab, egal warum (Fund, nicht lesbares Repo, ungültige `cwk.json`), löscht es den Ausgabeordner. So bleibt kein halber oder nicht gescannter Inhalt zum Hochladen liegen.
- `--out` leert `cwk collect` nur, wenn der Ordner leer ist oder von einem früheren Lauf stammt (Datei `.cwk-collect`). Der Checkout von `werkstatt` oder ein Ordner darüber ist als Ziel nicht erlaubt.

## 2. Lokal bauen

```bash
CWK_READ_TOKEN=<Token der Lese-App> pnpm cwk collect --visibility public --source . --out apps/docs/content
pnpm --filter @codeslage/docs build
```

`CWK_READ_TOKEN` ist ein Installations-Token der App `codeslage-cwk-read` (kein persönliches Token, siehe `docs/secrets.md`). Ohne dieses Token lässt sich nur der Build mit eigenem Inhalt prüfen: `DOCS_CONTENT_DIR=<Ordner> pnpm --filter @codeslage/docs build`. `--source` ist Pflicht und muss ein Checkout von `werkstatt` sein (von dort kommen die eigene Doku und `public-scan`). Lokal liest der Scan die Sperrliste aus `.sperrliste` in diesem Checkout, in der CI aus `PUBLIC_BLOCKLIST`.

## 3. Veröffentlichung

- `portal.yml` in `codeslage/platform` läuft jede Nacht um 04:07 UTC und auf Knopfdruck (Actions → Docs-Portal → Run workflow; mit Haken bei `simulate_failure` bricht er absichtlich ab, Test der Fehler-Mail). Schritte: Token der Lese-App, Checkout von `werkstatt/main`, `cwk collect --visibility public` mit `PUBLIC_BLOCKLIST`, Build von `apps/docs`, Upload mit `pnpm run deploy` (`wrangler pages deploy`).
- Ziel ist das Pages-Projekt `codeslage-docs` mit der Domain `docs.codeslage.de` und dem DNS-Eintrag `docs` (`infra/tofu/live/docs.tf`). Das Projekt heißt mit Präfix, weil die `pages.dev`-Adresse kontoübergreifend eindeutig sein muss.
- Secrets in `platform`: `CF_PAGES_TOKEN` (`codeslage-pages-platform`, nur Cloudflare Pages Edit) und `CLOUDFLARE_ACCOUNT_ID`, dazu die Lese-App und `PUBLIC_BLOCKLIST` (`docs/secrets.md`).
- Live-Prüfung auf Anforderung: `pnpm test:infra docs-portal.test.ts` (HTTPS, eine Startseite je veröffentlichtem Repo, `internal` und `cwk-sample-no-code` fehlen).
- Ein Fund im Scan oder ein anderer Fehler macht den Lauf rot und erzeugt eine Mail. Die zuletzt hochgeladene Fassung bleibt dann online, bis ein Lauf wieder grün ist.

## 4. Bekannte Grenzen

- Relative Links auf andere Markdown-Dateien (`[x](../prozess/release.md)`) zeigen im Portal ins Leere, weil Starlight Seiten ohne `.md` ausliefert. Stand 2026-12-13 betrifft das 20 von 50 Links in der Doku von `werkstatt`.
- Dateien außerhalb von `docs/` und `specs/` (z. B. `CONSTITUTION.md`) sind nicht im Portal; AK-11 nennt genau diese beiden Ordner.

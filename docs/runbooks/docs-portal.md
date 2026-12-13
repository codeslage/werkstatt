# Runbook: Docs-Portal

> Stand: 2026-12-13 (Plan 05 Schritt 5, PR-5a: Gerüst und Einsammeln; Veröffentlichung folgt mit PR-5b) · Bezug: ADR 0013, `specs/05-projekt-plattform/plan.md` (Schritt 5), AK-11, AK-14, AK-15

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

- Für die öffentliche Site läuft nach dem Einsammeln der Öffentlich-Scan (`tools/public-scan`, Modus `dir`, Sperrliste Pflicht). Ein Fund bricht ab und löscht den gesammelten Inhalt, damit nichts davon hochgeladen werden kann (AK-15). Die Meldung nennt keinen Inhalt; Details zeigt nur ein lokaler Lauf mit `--report`.

## 2. Lokal bauen

```bash
CWK_READ_TOKEN=<Token der Lese-App> pnpm cwk collect --visibility public --out apps/docs/content
pnpm --filter @codeslage/docs build
```

`CWK_READ_TOKEN` ist ein Installations-Token der App `codeslage-cwk-read` (kein persönliches Token, siehe `docs/secrets.md`). Ohne dieses Token lässt sich nur der Build mit eigenem Inhalt prüfen: `DOCS_CONTENT_DIR=<Ordner> pnpm --filter @codeslage/docs build`. Den lokalen Scan liest `public-scan` aus `.sperrliste` im Checkout von `werkstatt` (`--source`, Standard: aktuelles Verzeichnis).

## 3. Bekannte Grenzen

- Relative Links auf andere Markdown-Dateien (`[x](../prozess/release.md)`) zeigen im Portal ins Leere, weil Starlight Seiten ohne `.md` ausliefert. Stand 2026-12-13 betrifft das 20 von 50 Links in der Doku von `werkstatt`.
- Dateien außerhalb von `docs/` und `specs/` (z. B. `CONSTITUTION.md`) sind nicht im Portal; AK-11 nennt genau diese beiden Ordner.

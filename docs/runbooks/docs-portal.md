# Runbook: Docs-Portal

> Stand: 2026-12-15 (Schritt 7: Aktualisierung per Webhook, Abschnitt 7); 2026-12-15 (Menüpfad Users, nachzuholende Probe aus T-34b); 2026-12-14 (Plan 05 Schritt 6: internes Portal hinter Cloudflare Access, Zugang erteilen und entziehen); 2026-12-13 (Schritt 5: Gerüst und Einsammeln in PR-5a, Veröffentlichung mit PR-5b) · Bezug: ADR 0013, `specs/05-projekt-plattform/plan.md` (Schritte 5 bis 7), AK-11, AK-12, AK-13, AK-14, AK-15, AK-24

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

- `portal.yml` in `codeslage/platform` läuft nach jedem Push mit Doku-Änderung (Abschnitt 7), jede Nacht um 04:07 UTC und auf Knopfdruck (Actions → Docs-Portal → Run workflow; mit Haken bei `simulate_failure` bricht er absichtlich ab, Test der Fehler-Mail). Schritte: Token der Lese-App, Checkout von `werkstatt/main`, `cwk collect --visibility public` mit `PUBLIC_BLOCKLIST`, Build von `apps/docs`, Upload mit `pnpm run deploy` (`wrangler pages deploy`).
- Ziel ist das Pages-Projekt `codeslage-docs` mit der Domain `docs.codeslage.de` und dem DNS-Eintrag `docs` (`infra/tofu/live/docs.tf`). Das Projekt heißt mit Präfix, weil die `pages.dev`-Adresse kontoübergreifend eindeutig sein muss.
- Secrets in `platform`: `CF_PAGES_TOKEN` (`codeslage-pages-platform`, nur Cloudflare Pages Edit) und `CLOUDFLARE_ACCOUNT_ID`, dazu die Lese-App und `PUBLIC_BLOCKLIST` (`docs/secrets.md`).
- Live-Prüfung auf Anforderung: `pnpm test:infra docs-portal.test.ts` (HTTPS, eine Startseite je veröffentlichtem Repo, `internal` und `cwk-sample-no-code` fehlen).
- Ein Fund im Scan oder ein anderer Fehler macht den Lauf rot und erzeugt eine Mail. Die zuletzt hochgeladene Fassung bleibt dann online, bis ein Lauf wieder grün ist.

## 4. Bekannte Grenzen

- Relative Links auf andere Markdown-Dateien (`[x](../prozess/release.md)`) zeigen im Portal ins Leere, weil Starlight Seiten ohne `.md` ausliefert. Stand 2026-12-13 betrifft das 20 von 50 Links in der Doku von `werkstatt`.
- Dateien außerhalb von `docs/` und `specs/` (z. B. `CONSTITUTION.md`) sind nicht im Portal; AK-11 nennt genau diese beiden Ordner.

## 5. Internes Portal

- `docs-internal.codeslage.de` zeigt die Doku aller Repos außer denen mit `docs: none` (Tabelle in Abschnitt 1) und dazu die Seite `/cwk-status/` mit der Übersicht aus `cwk status`. Dieselbe App baut sie, mit eigenem Inhalts- und Build-Ordner (`content-internal`, `dist-internal`), damit nichts Internes in den öffentlichen Upload gerät.
- `portal.yml` baut die interne Site nach der öffentlichen: `cwk collect --visibility internal`, die Übersicht von `status.md` auf dem Branch `cwk-status` in `platform` (schreibt `status.yml` jede Nacht), Build mit `DOCS_SITE=https://docs-internal.codeslage.de`, Upload mit `pnpm run deploy:internal`. Nach einer Änderung an `status.yml` erst `status.yml` laufen lassen, dann `portal.yml`, sonst fehlt `status.md` und der Lauf ist rot.
- Tofu: Pages-Projekt `codeslage-docs-internal`, Domain und DNS-Eintrag `docs-internal` in `infra/tofu/live/docs.tf`; Cloudflare Access in `infra/tofu/live/access.tf`. Die Anwendung schützt die Domain, die `pages.dev`-Adresse (Attribut `subdomain`) und alle Vorschau-Adressen (`*.<subdomain>`). Angemeldet wird mit einem Einmal-Code an die Mail-Adresse (Zero Trust: `platform-setup.md`, Abschnitt 3). Eine Anmeldung gilt 24 Stunden.
- Live-Prüfung: `pnpm test:infra docs-internal.test.ts` mit `CLOUDFLARE_API_TOKEN` und `CLOUDFLARE_ACCOUNT_ID`. Ohne Anmeldung müssen Startseite, tiefe Seite, Suchindex und Sitemap über Domain, `pages.dev` und Vorschau umgeleitet oder abgelehnt werden.

## 6. Zugang erteilen und entziehen

Die Liste der Mail-Adressen steht an zwei Stellen, nie im Repo: in der lokalen `.env` (`ACCESS_EMAILS`) und als GitHub Secret `ACCESS_EMAILS` in `werkstatt` (für den Drift-Check). Wer Zugang hat und seit wann, hält der Inhaber in `codeslage/internal` fest.

1. In der `.env` die Liste ändern. Format ist eine JSON-Liste in einfachen Anführungszeichen, z. B. `ACCESS_EMAILS='["<Adresse>", "<Adresse>"]'`.
2. Plan und Anwendung wie in `tofu-state.md` (Abschnitt „Lokal arbeiten“): `tofu plan` zeigt nur eine Änderung an `cloudflare_zero_trust_access_policy.docs_internal`. Danach `tofu apply` nach Freigabe.
3. Das Secret in `werkstatt` angleichen (Actions und Dependabot), sonst ist der Drift-Check rot:

   ```bash
   gh secret set ACCESS_EMAILS -R codeslage/werkstatt
   gh secret set ACCESS_EMAILS -R codeslage/werkstatt --app dependabot
   ```

4. Eintrag in `codeslage/internal` nachziehen.
5. Entziehen: Beim nächsten Aufruf fragt Access neu nach. Eine laufende Anmeldung gilt bis zu 24 Stunden weiter. Soll sie sofort enden: Zero Trust → **Team & Resources → Users** → Person → **Revoke session**.
6. Prüfen: Mit der neuen Adresse im privaten Browserfenster anmelden. Nach dem Entziehen schickt Access an diese Adresse keinen Code mehr, die Anmeldung wird abgelehnt.
7. Bei der **ersten** Freischaltung einer weiteren Person zusätzlich die Probe aus T-34b nachholen: eine Test-Adresse freischalten, damit lesen, wieder entfernen, Sitzung beenden, Anmeldung abgelehnt. Ergebnis im Protokoll `2026-12-15-05-t-30-t-35-docs-internal.md` (Punkt 8) ergänzen und T-34b in `specs/05-projekt-plattform/tasks.md` auf ✅ setzen; damit ist AK-24 vollständig belegt.

## 7. Aktualisierung per Webhook

- Ein Organisations-Webhook meldet jeden Push an den Worker `docs-trigger.codeslage.de` (`apps/docs-trigger`). Er prüft die Signatur (sonst `401`) und die Nutzdaten (sonst `400`) und tut nichts (`204`) bei Pushes auf andere Branches als `main` oder ohne relevante Pfade.
- Relevant sind dieselben Pfade wie in `cwk collect`: `docs/`, `specs/`, `README.md` und `cwk.json` → `portal.yml`. Bei `werkstatt` zusätzlich die Quellen aus `cwk/manifest.json` im Stand des Pushes und das Manifest selbst → `sync.yml`. Enthält der Webhook die volle Liste von 2048 Commits (Grenze von GitHub), fehlen womöglich Pfade; dann startet der Worker beide Läufe (bei Projekt-Repos nur `portal.yml`).
- Gestartet wird per `workflow_dispatch` auf `main` mit dem Token „docs-trigger“ des Inhabers (`202`). Beide Starts laufen getrennt: Ist das Manifest nicht lesbar, startet `portal.yml` trotzdem. Lehnt GitHub einen Start ab oder ist das Manifest nicht lesbar, antwortet der Worker `502`.
- **Fehler finden:** Organisation → Settings → Webhooks → Recent Deliveries zeigt jede Zustellung mit Antwort und lässt sie mit **Redeliver** neu senden. Das Log des Workers (Cloudflare → Workers → `docs-trigger` → Logs) enthält je Anfrage nur Ergebnis und Grund, bei `502` auch den Repo-Namen, nie Pfade oder Personendaten. Fällt der Webhook aus, holen die nächtlichen Läufe von `portal.yml` und `sync.yml` die Änderung nach; die 15 Minuten aus AK-12 gelten dann nicht.
- **Code des Workers ändern:** Der Code liegt in `apps/docs-trigger/src` (JavaScript mit Typprüfung, kein Build-Schritt). `infra/tofu/live/worker.tf` lädt ihn hoch. Nach dem Merge zeigt der Drift-Check eine Abweichung, bis der Inhaber `tofu apply` ausgeführt hat (`tofu-state.md`). Die Secrets bleiben dabei erhalten (`keep_bindings`).
- **Secrets und Webhook einrichten oder erneuern:** `platform-setup.md`, Abschnitt 4.
- **Prüfen:** `pnpm test:infra docs-trigger.test.ts` (läuft auch wöchentlich im Drift-Check: Worker erreichbar, ohne gültige Signatur abgelehnt). Ende zu Ende, schreibend und deshalb nur auf Anforderung: `DOCS_FRESHNESS=1 GITHUB_TOKEN=$(gh auth token) pnpm test:infra docs-freshness.test.ts`. Der Test ändert `docs/webhook-probe.md` in `cwk-sample` per PR, merged nach grünem `ci-ok` und ist rot, wenn die neue Marke nicht nach 15 Minuten auf `docs.codeslage.de` steht.

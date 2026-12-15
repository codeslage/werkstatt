# Runbook: CWK ausrollen (Sync) und Übersicht

> Stand: 2026-12-06 · Bezug: `specs/05-projekt-plattform/` (AK-7, AK-8, AK-19, AK-25, AK-27), Plan 05 Schritt 3, ADR 0011, `platform-setup.md`
> Wer: in öffentliche Repos `sync.yml` in `platform`, in private Repos der Inhaber lokal

Eine gemergte Änderung am CWK in `werkstatt` ist ein **CWK-Release**: Sie kommt per Sync-PR in die Projekte. `cwk sync` nimmt immer den neuesten Stand von `werkstatt/main`, nicht den Stand des lokalen Checkouts.

## 1. Was ein Sync tut

Für jedes Repo der Soll-Menge:

1. Klonen und `cwk.json` lesen. Fehlt sie, ist das Repo rot („nicht angebunden“). Die übrigen Repos laufen weiter.
2. Den Branch `cwk/sync` auschecken. Gibt es ihn noch nicht, entsteht er neu von `main`. Gibt es ihn, holt der Sync `main` per Merge hinein. Es gibt nie einen Force-Push: Eigene Commits auf dem Branch bleiben.
3. Jede CWK-Datei des Teils (Regeln, mit Code auch Code) im neuen Stand schreiben, `@CWK_REF` durch den Commit ersetzen. In ergänzbaren Dateien bleibt der Projektblock aus dem Stand des Branches. In `cwk.json` ändert sich nur der Wert von `cwk`.
4. Ohne Änderung passiert nichts, kein Commit und kein PR. Sonst committen, pushen und den PR anlegen oder den offenen aktualisieren. Die Beschreibung nennt den alten und den neuen Stand und verlinkt die Änderungen in `werkstatt`.

## 2. Öffentliche Repos: `sync.yml` in `platform`

- Starten: `gh workflow run sync.yml -R codeslage/platform`. Nach dem Anbinden von `internal` läuft er auch nächtlich (T-40).
- Soll-Menge: alle öffentlichen, nicht archivierten Repos, die die Lese-App `codeslage-cwk-read` sieht, ohne `werkstatt`. Branch und PR legt die Schreib-App `codeslage-cwk` an.
- Ein neues öffentliches Repo muss in der Installation der Schreib-App sein (`cwk new` nimmt es auf). Sonst scheitert dort der Push.

## 3. Private Repos: lokal mit dem gh-Login

Die Schreib-App hat in privaten Repos keinen Zugriff (Plan 05, P1). Der Inhaber rollt dort selbst aus, in einem Checkout von `werkstatt` (der Branch ist egal, der Stand kommt aus `origin/main`):

```bash
pnpm cwk sync --private
```

Ein einzelnes Repo, öffentlich oder privat:

```bash
pnpm cwk sync --repo internal
```

Der gh-Login kann einen Sync-PR auch selbst mergen. Das ist bewusst so (P1): Auf GitHub Free gibt es für private Repos keinen Schutz. Liegt ein privates Repo 14 Tage hinter dem neuesten Stand, meldet das `cwk status` per Mail (Schritt 4).

## 4. Sync-PR prüfen und mergen

- Die CI des Sync-PR muss grün sein. Passt eine neue Konfiguration nicht zu den Werkzeug-Versionen im Projekt, fällt das hier auf.
- In öffentlichen Repos braucht der Merge ein Code-Owner-Review des Teams `maintainers` zum neuesten Push. Die Schreib-App kann nicht mergen. Kommt nach der Freigabe ein neuer Sync-Commit, verfällt die Freigabe.
- Eigene Anpassungen gehören in den Projektblock. Ein eigener Commit auf `cwk/sync` bleibt beim nächsten Sync erhalten.

## 5. Sync-Test (T-20)

Auf Anforderung, z. B. nach Änderungen an `cwk sync` oder `sync.yml`. Er prüft den Zustand nach einem Lauf: je öffentlichem Projekt-Repo genau ein offener Sync-PR der Schreib-App, `cwk.json` auf `cwk/sync` mit dem Stand von `werkstatt/main`, die Probe je Teil (`.cwk/probe.md`, `.cwk/probe-code.md` nur mit Code), jeder Sync-PR gesperrt, keine App auf einer Bypass-Liste, keine Sync-PRs in `werkstatt` und privaten Repos.

1. In `werkstatt` per PR die Zeile „Stand der Probe“ in `cwk/files/.cwk/probe.md` und `probe-code.md` hochzählen und mergen.
2. `sync.yml` starten (Abschnitt 2) und abwarten.
3. Prüfen:
   ```bash
   GITHUB_TOKEN=$(gh auth token) pnpm test:infra infra/tests/cwk-sync.test.ts
   ```
4. Zwei Änderungen ergeben einen PR: Schritte 1 bis 3 wiederholen, ohne die Sync-PRs zu mergen. Der Test verlangt weiter genau einen PR je Repo.
5. Eigener Commit bleibt: einen Commit auf `cwk/sync` eines Repos pushen, Schritte 1 und 2 wiederholen, dann mit `CWK_OWN_COMMIT=<repo>:<sha>` prüfen.

## 6. Übersicht und Erinnerung (`status.yml`)

`cwk status` läuft jede Nacht in `platform` und schreibt die Übersicht in die Zusammenfassung des Laufs: je Projekt-Repo CWK-Stand, Rückstand, offener Sync-PR und Datum der Sperrliste. Rot wird der Lauf (und damit eine Mail an den Inhaber), wenn

- ein Repo keine `cwk.json` hat,
- ein öffentliches Projekt-Repo nicht in der Installation von `codeslage-cwk` ist oder ein privates darin ist,
- der aktuelle `cwk check` gegen `main` eines Repos Abweichungen findet, der Pin nicht in `werkstatt/main` liegt oder der Projektblock von cspell alle Dateien ausnimmt,
- ein Sync-PR 14 Tage offen ist (danach wöchentlich, Datum in `state.json` auf dem Branch `cwk-status`),
- in einem privaten Repo seit dem letzten Lauf ein Commit auf `main` ohne PR dazukam (außer dem Eintrag von `cwk secrets` in `platform/blocklist-status.json`), `main` neu geschrieben wurde (Force-Push) oder das Repo 14 Tage hinter dem neuesten Stand liegt, ohne dass ein Sync-PR offen ist,
- die Daten eines Repos nicht lesbar sind, z. B. eine ungültige `cwk.json`. Die übrigen Repos werden trotzdem bewertet.

Den zuletzt geprüften Stand von `main` je privatem Repo hält `state.json` fest. Gibt es ihn noch nicht (erster Lauf, neues Repo), prüft der Lauf die Commits der letzten 48 Stunden. Ein neues privates Repo aus `cwk new` meldet seinen ersten Commit deshalb einmal als „ohne PR“: erwartet, der nächste Lauf ist wieder grün.

## 7. Sperrliste geändert

Ein Begriff darf weder `'''` noch Steuerzeichen (außer Tab) enthalten; sonst brechen alle Scans mit Exit 2 ab (`historien-scan.md`, Abschnitt 3). Nach jeder Änderung an `.sperrliste` setzt `cwk secrets` das Secret `PUBLIC_BLOCKLIST` in allen Repos neu und trägt das Datum in `platform/blocklist-status.json` ein:

```bash
pnpm cwk secrets
```

## 8. Wenn etwas schiefgeht

- **„nicht angebunden, cwk.json fehlt“:** Das Repo hat keine `cwk.json`. Anbinden per PR mit `cwk.json` (`neues-projekt.md`) oder archivieren, wenn es nicht mehr gebraucht wird.
- **„ist die CWK-Quelle, kein Ziel für den Sync“:** `--repo werkstatt` ist nicht vorgesehen.
- **Datei aus dem CWK gestrichen oder umbenannt:** Der Sync löscht die alte Datei selbst, wenn sie im bisherigen Manifest stand (T-48). Dateien, die nur das Projekt hat, fasst er nicht an.
- **Sync-PR ohne Merge geschlossen:** Liegt `cwk/sync` weiter vor `main`, legt der nächste Lauf wieder einen PR an. Einen CWK-Stand lehnt man deshalb nicht durch Schließen ab, sondern durch eine Änderung in `werkstatt`.
- **Merge-Konflikt auf `cwk/sync`:** Ein eigener Commit auf dem Branch widerspricht `main`. Den Konflikt auf dem Branch per Hand lösen und pushen, danach den Sync erneut starten.
- **`cwk status`: „Daten nicht lesbar“ mit `compare` und HTTP 404 bei einem privaten Repo:** Der in `state.json` gemerkte Stand von `main` existiert nicht mehr, z. B. weil das Repo gelöscht und neu angelegt wurde. Auf dem Branch `cwk-status` von `platform` in `state.json` unter `checked` den Eintrag des Repos löschen und committen. Der nächste Lauf prüft dann wie beim ersten Mal die letzten 48 Stunden.
- **„CWK_READ_TOKEN fehlt“:** `cwk sync` ohne Option braucht das Token der Lese-App. Lokal `--private` oder `--repo` verwenden.
- **Token-Schritt in `sync.yml` rot:** Client-ID oder Schlüssel der App stimmen nicht. Neuen Schlüssel erzeugen und das Secret neu setzen (`platform-setup.md`, Abschnitt 2).

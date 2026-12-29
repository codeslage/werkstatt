# Runbook: Kundenseite mit dem Site-Kit

> Stand: 2026-12-28 · Bezug: `specs/11-site-kit/` (AK-10, AK-15, AK-17, AK-18), ADR 0019, ADR 0020
> Wer: Claude baut mit Beispielwerten, der Inhaber setzt echte Angaben ein, pusht, lädt hoch und gibt frei

Ein Muster ist die erste Kundenseite. `<name>` ist neutral und nennt den Kunden nicht.

## 1. Neue Seite anlegen

1. Mit dem Kunden Seiten, Stil und Texte grob klären. Jedes Thema bekommt eine eigene Seite. Mehrere Stile zur Auswahl sind billig: Sie unterscheiden sich nur im Theme.
2. Privates Repo anlegen: `pnpm cwk new <name> --private` (`neues-projekt.md`). Die Beispiel-App, `Dockerfile` und den Docker-Eintrag in `dependabot.yml` entfernen.
3. Kit in fester Fassung einbinden: `"@codeslage/site-kit": "github:codeslage/werkstatt#site-kit-vX.Y.Z&path:/packages/site-kit"`. Dazu `astro` und die Werkzeuge in den Fassungen der Musterseite `apps/site-kit-demo`.
4. `astro.config.ts` mit `siteKit({ theme, live })`; `live` bleibt aus, bis die Seite freigegeben ist. Nur die Messung mit Lighthouse baut mit `live: true` und immer mit Beispielwerten (`SITE_PRIVATE_DIR=` davor).
5. Alle sichtbaren Texte in `angaben.beispiel.json`, mit erfundenen Werten. Seiten lesen sie mit `loadDetails` und enthalten nur Aufbau. Bauteile und ihre Angaben: `packages/site-kit/src/schema/components.js`, Beispiele: `apps/site-kit-demo/src/pages/`.
6. Theme anlegen: Farben mit WCAG-AA-Kontrast, nur Systemschriften.
7. Prüfungen: `defineSiteChecks` aus `@codeslage/site-kit/testing` für alle Seiten, `lighthouserc.json` wie bei der Musterseite. In `ci.yml` ein Job mit Browser-Tests und Lighthouse, aufgenommen in `needs` von `ci-ok`.
8. Push-Hook: `.githooks/pre-push` mit `exec pnpm exec site-kit-check-push "$@"`, dazu `"prepare": "git config core.hooksPath .githooks || true"`.

Fehlt ein Bauteil, kommt es zuerst per PR ins Kit. Nichts daraus wird in die Kundenseite kopiert.

## 2. Texte, die gefunden werden

- Ort und Liefergebiet, konkrete Leistungen und Preise nennen, dazu echte Fragen von Kunden mit klaren Antworten.
- `business` in `SiteLayout` füllen: Name, Beschreibung, Einzugsgebiet, Kontakt. Suchmaschinen und KI-Assistenten lesen daraus, wer was wo anbietet.

## 3. Echte Angaben

1. Die Wahl des Kunden schriftlich festhalten: Darf Cloud-KI seine Inhalte verarbeiten? Der Nachweis liegt nur lokal beim Inhaber (`docs/dsgvo.md`, Ausnahme). Ohne Zustimmung setzt der Inhaber die Angaben selbst ein.
2. Ordner außerhalb jedes Repos anlegen, darin `angaben.json` mit denselben Feldern wie das Beispiel und `bilder/`. Nur echte Bilder, keine Kopien der Beispielbilder.
3. Bauen: `SITE_PRIVATE_DIR=<ordner> pnpm build`. Das Ergebnis liegt in `<ordner>/build/`.
4. Pushen: `SITE_PRIVATE_DIR=<ordner> git push`. Der Hook sucht echte Angaben in allen neuen Commits.

**Prüfliste vor dem ersten echten Upload:** Zustimmung liegt vor · Rechte an allen Bildern geklärt · keine Daten anderer Personen ohne deren Erlaubnis, auch nicht auf Fotos · Ort und Gerät aus den Bildern entfernt · Kontaktlinks einmal angeklickt · Eintrag „Vorschau für Kunden“ in `docs/dsgvo.md` geprüft, AVV und Grundlage der Übermittlung gelten noch · keine kostenpflichtige Zusatznutzung in den KI-Tarifen.

## 4. Vorschau einrichten (einmalig)

**Token:** Im Cloudflare-Dashboard einen Token `codeslage-vorschau` nur mit „Cloudflare Pages: Edit“ und Ablaufdatum anlegen (`docs/secrets.md`). In den Schlüsselbund legen; der Befehl fragt den Token verdeckt ab:

```bash
set -a; . ./.env; set +a
security add-generic-password -U -s codeslage-vorschau -a "$CLOUDFLARE_ACCOUNT_ID" -T "" -w
```

**Mail-Liste:** eine Datei außerhalb jedes Repos, je Kennung die Adressen mit Zugang, der Inhaber eingeschlossen: `{"a": ["person@example.com"]}`.

**Eigener Name (freiwillig):** Ohne Angabe heißt die Adresse `vorschau-<kennung>.codeslage.de`. Eine zweite private Datei gibt ihr einen anderen Namen: `{"b": "vorschau-beispiel"}`. Der Name ist öffentlich sichtbar (DNS, Zertifikatslisten), also höchstens ein Vorname und nur mit Einverständnis des Kunden. Vor dem ersten Anlegen festlegen. Eine Vorschau mit Inhalt wird nie umbenannt, denn die neue Adresse könnte erreichbar sein, bevor die Sperre greift. Stattdessen die Kennung löschen (Abschnitt 6), mit dem neuen Namen leer anlegen und die Probe wiederholen.

**Anlegen und ändern** (`tofu-state.md` beschreibt State und Passphrase):

```bash
set -a; . ./.env; set +a
export TF_VAR_account_id="$CLOUDFLARE_ACCOUNT_ID" TF_VAR_state_passphrase="$TF_ENCRYPTION_PASSPHRASE"
export TF_VAR_preview_emails="$(cat <mail-liste>)"
export TF_VAR_preview_names="$(cat <name-datei>)"   # nur mit eigenem Namen, dann bei jedem Lauf
tofu -chdir=infra/tofu/previews init -backend-config="endpoints={s3=\"$R2_ENDPOINT\"}"
tofu -chdir=infra/tofu/previews plan -out=previews.tfplan
```

Den Plan lesen, bevor er angewendet wird. Er darf nur Vorschauen betreffen. Löscht oder ersetzt er etwas, etwa Domain und DNS-Eintrag bei einer Umbenennung: anhalten, die betroffenen Einträge nennen und erst nach ausdrücklicher Freigabe des Inhabers für genau diese Löschung anwenden (Constitution V).

Erst danach anwenden:

```bash
tofu -chdir=infra/tofu/previews apply previews.tfplan
```

**Probe vor den ersten echten Daten**, mit Beispielwerten und einer Test-Adresse:

1. Upload (Abschnitt 5) und im privaten Browserfenster ohne Anmeldung öffnen: nur die Anmeldeseite.
2. Mit der Test-Adresse anmelden: Entwurf sichtbar. In den Entwicklerwerkzeugen nur technisch nötige Cookies, kein Browser-Speicher, nichts von fremden Servern außer der Anmeldung.
3. Mit einer Adresse, die nicht auf der Liste steht: kein Zugang. Gibt es schon zwei Kunden, zusätzlich gegenseitig prüfen.
4. Zugang entziehen (Abschnitt 6) und mit derselben Sitzung neu laden: gesperrt.
5. Den Stand im Dashboard löschen: Seine Adresse zeigt keinen Inhalt mehr.

Ergebnis ohne Namen und Adressen in `docs/protokolle/` festhalten.

## 5. Entwurf hochladen

```bash
pnpm site-preview upload a <ordner>/build          # https://vorschau-a.codeslage.de
pnpm site-preview upload a <ordner>/build creme    # eigener Stand für einen Stil
```

Das Skript prüft den Build und die Sperre, fragt nach und prüft danach erneut. Der Upload ist die Freigabe für den Kunden. Meldet es `ACHTUNG`, den genannten Stand sofort im Dashboard löschen (Workers & Pages → Projekt → Deployments).

## 6. Zugang geben, entziehen, Vorschau löschen

- **Geben:** Adresse in die Mail-Liste, Plan und Anwendung wie in Abschnitt 4, danach einmal mit Beispielwerten hochladen und die Sperre prüfen.
- **Entziehen:** Adresse aus der Liste, Plan und Anwendung. Danach die laufende Sitzung beenden, sonst gilt sie bis zu 7 Tage weiter: Zero Trust → Team & Resources → Users → Person → Revoke session. Den Nutzereintrag dort löschen.
- **Löschen:** spätestens 30 Tage nach Livegang oder Abbruch, mit Kalendertermin nach 20 Tagen. Kennung aus der Mail-Liste entfernen, den Löschplan lesen, anwenden. Danach zeigt `tofu plan` keine Änderung, und keine Adresse liefert Inhalt.

## 7. Neue Fassung des Kits

Im Kundenrepo den Tag in `package.json` ändern, `pnpm install`, Prüfungen laufen lassen, Vorschau ansehen, PR. Ohne diesen Schritt ändert sich an der Seite nichts.

## 8. Livegang

Eigener Schritt nach Freigabe durch Inhaber und Kunde: gültige Texte für Impressum und Datenschutz, Domain und Hosting mit Eintrag in `docs/dsgvo.md`, `site` auf die echte Adresse, `live: true`, danach die Vorschau löschen. Keine Besuchsmessung ohne eigene Entscheidung.

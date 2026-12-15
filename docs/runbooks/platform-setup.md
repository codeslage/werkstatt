# Runbook: Einrichtung der Projekt-Plattform

> Stand: 2026-12-15 (Abschnitt Webhook und Token „docs-trigger“, Plan 05 T-37); 2026-12-14 (Abschnitt Zero Trust, Plan 05 T-30); 2026-11-27 · Bezug: `specs/05-projekt-plattform/plan.md` (Voraussetzungen V1–V6), ADR 0011, 0012, 0013
> Wer: der Inhaber. Claude legt keine Konten, Teams oder Apps an und gibt keine Tokens ein (Plan 05).
> Die Abschnitte kommen mit den Schritten des Plans dazu: Team (Schritt 2), GitHub Apps (Schritt 3), Cloudflare (Schritte 5–7).

## 1. Team `maintainers` (V1)

Das Team ist Code-Owner aller Dateien in jedem öffentlichen Projekt-Repo und in `werkstatt` (`CODEOWNERS`: `* @codeslage/maintainers`). Ein Sync-PR braucht deshalb sein Review. Eine App kann nicht Mitglied sein.

1. GitHub → Organisation `codeslage` → **Teams** → **New team**.
2. Name `maintainers`, Beschreibung „Code-Owner aller Repos (CWK)“.
3. Sichtbarkeit **Visible**. Ein geheimes Team kann kein Code-Owner sein.
4. Einziges Mitglied ist der Inhaber. Weitere Mitglieder kommen erst mit weiteren Personen dazu (Spec 05, Frage 3).
5. Prüfen:

   ```bash
   gh api /orgs/codeslage/teams/maintainers --jq '.privacy + " " + (.members_count|tostring)'
   ```

   Erwartet: `closed 1` (`closed` heißt bei GitHub „sichtbar“).

Schreibrecht je Repo setzt `cwk new`. In `werkstatt` setzt es der Inhaber selbst (T-08, am 2026-11-23). Ob es wirkt, zeigt der Job „Repo-Einstellungen“: Hat das Team kein Schreibrecht, meldet GitHub für `CODEOWNERS` „Unknown owner“.

## 2. GitHub Apps (V2)

Zwei Apps mit getrennten Rechten (Plan 05, V2; ADR 0011). Beide gehören der Organisation, nicht dem Konto des Inhabers.

| App                  | Rechte (Repository permissions)                                                                    | Installation                                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `codeslage-cwk-read` | Contents: Read, Pull requests: Read, Metadata: Read                                                | **All repositories**                                                                                       |
| `codeslage-cwk`      | Contents: Read and write, Workflows: Read and write, Pull requests: Read and write, Metadata: Read | **Only select repositories**: nur öffentliche Projekt-Repos, also nicht `werkstatt` und kein privates Repo |

Für jede App:

1. GitHub → Organisation `codeslage` → **Settings** → **Developer settings** → **GitHub Apps** → **New GitHub App**.
2. Name wie oben. Homepage URL: `https://github.com/codeslage`.
3. **Webhook:** „Active“ abwählen. Die Apps reagieren auf nichts, sie werden nur aus Workflows heraus benutzt.
4. Rechte wie in der Tabelle, sonst nichts. Organization und Account permissions bleiben auf „No access“.
5. „Where can this GitHub App be installed?“: **Only on this account**.
6. Nach dem Anlegen: **Generate a private key**. Die Datei lädt der Browser herunter. Sie kommt nur in die Secrets unten und wird danach gelöscht, nicht im Passwortmanager aufbewahrt (ein neuer Schlüssel lässt sich jederzeit erzeugen).
7. **Install App** → Organisation `codeslage` → Auswahl wie in der Tabelle. Bei `codeslage-cwk` sind das heute `project-template`, `cwk-sample` und `quiz`. Neue öffentliche Repos nimmt `cwk new` selbst auf.

Secrets in `platform` (Client-ID aus der Seite der App, „Client ID“; der Schlüssel aus der Datei):

```bash
gh secret set CWK_READ_CLIENT_ID -R codeslage/platform
gh secret set CWK_READ_PRIVATE_KEY -R codeslage/platform < <Datei von codeslage-cwk-read>.pem
gh secret set CWK_WRITE_CLIENT_ID -R codeslage/platform
gh secret set CWK_WRITE_PRIVATE_KEY -R codeslage/platform < <Datei von codeslage-cwk>.pem
```

Prüfen (zeigt nur Namen, keine Werte):

```bash
gh api /orgs/codeslage/installations --jq '.installations[] | .app_slug + " " + .repository_selection'
gh secret list -R codeslage/platform
```

Erwartet: `codeslage-cwk-read all`, `codeslage-cwk selected` und die vier Secrets. Welche Repos `codeslage-cwk` erreicht, prüft ab T-20 `infra/tests/cwk-sync.test.ts`.

**Claude GitHub App ohne `platform` (P1 c, Entscheidung vom 2026-11-27):** Über sie ließen sich sonst die Ersatzprüfung oder die Zeitpläne in `platform` ändern, wo GitHub Free keinen Schutz für `main` bietet. Lokale Sitzungen arbeiten dort weiter mit dem gh-Login des Inhabers, Cloud-Sitzungen nicht.

1. Organisation `codeslage` → **Settings** → **GitHub Apps** → **Claude** → **Configure**.
2. **Repository access:** **Only select repositories**, alle Repos außer `platform` auswählen, **Save**.

Prüfen: `gh api /orgs/codeslage/installations --jq '.installations[] | .app_slug + " " + .repository_selection'` zeigt `claude selected`. Neue Repos nimmt diese App danach nicht mehr von selbst auf (`neues-projekt.md`).

## 3. Cloudflare Zero Trust (V5)

Cloudflare Access schützt das interne Docs-Portal `docs-internal.codeslage.de` (Plan 05, Schritt 6). Access gehört zu Zero Trust. Zero Trust wird einmal im Dashboard aktiviert, alles Weitere steht in `infra/tofu/live/access.tf`.

1. Cloudflare-Dashboard → **Zero Trust** aufrufen und Plan **Free** wählen (bis 50 Personen, 0 €). Cloudflare verlangt dabei unter Umständen ein Zahlungsmittel, auch wenn nichts berechnet wird.
2. Cloudflare vergibt dabei einen zufälligen **Team-Namen** (z. B. `cold-fire-a2b2`). Er wird Teil der Anmelde-Adresse `<team>.cloudflareaccess.com`. Ändern unter **Zero Trust → Settings → Team domain → Edit**, solange noch nichts daran hängt.
3. **Zero Trust → Integrations → Identity providers:** Dort muss **One-time PIN** stehen. Fehlt sie: **Add new → One-time PIN**. Weitere Methoden (Google, GitHub usw.) kommen nicht dazu. Die Anmeldeseite zeigt zusätzlich **„Cloudflare“** (Anmeldung mit einem Cloudflare-Konto); das bringt Cloudflare von Haus aus mit. Die Anwendung in `access.tf` lässt alle Methoden des Teams zu, die Policy lässt aber auf jedem Weg nur Adressen aus der Liste durch (Protokoll `2026-12-15-05-t-30-t-35-docs-internal.md`, Punkt 9).
4. Team-Name: `codeslage` (darf öffentlich sein, Entscheidung des Inhabers vom 2026-12-15). Anmelde-Adresse also `https://codeslage.cloudflareaccess.com`.
5. Prüfen: `https://codeslage.cloudflareaccess.com` zeigt die Anmeldeseite von Cloudflare Access.

Rechte für Tofu: `codeslage-tofu-rw` hat Access: Apps Edit und Access: Policies Edit, `codeslage-tofu-ro` beides lesend (`docs/secrets.md`, Erweiterung V3). Die Anmeldemethoden verwaltet Tofu bewusst nicht. Dafür bräuchte der Token zusätzlich „Access: Organizations, Identity Providers, and Groups Edit“, und die eine Einstellung steht hier als Runbook (Artikel X).

## 4. Webhook und Token „docs-trigger“ (V6)

Ein Organisations-Webhook meldet jeden Push an den Worker `docs-trigger.codeslage.de` (`apps/docs-trigger`, `infra/tofu/live/worker.tf`). Der Worker startet `portal.yml` bzw. `sync.yml` in `platform` (Plan 05, Schritt 7). Er braucht zwei Secrets. Beide setzt der Inhaber direkt beim Worker, nicht über Tofu: So braucht der Drift-Check keinen Schreib-Token, und der State enthält keine Secrets (Plan v4.10).

Voraussetzung: Der Worker existiert, also ist `tofu apply` mit `worker.tf` gelaufen (`tofu-state.md`). Bis die Secrets gesetzt sind, lehnt er jeden Webhook mit 401 ab.

1. **Token:** GitHub → Profilbild → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**. Name `docs-trigger`, Resource owner `codeslage`, Ablauf 1 Jahr (Datum notieren), **Repository access: Only select repositories → `platform`**, **Permissions → Repository → Actions: Read and write** (Metadata: Read kommt von selbst dazu), sonst nichts. Absichtlich ein Token des Inhabers und keine App: Der Inhaber ist dann Auslöser der Läufe und bekommt deren Fehler-Mails (AK-16, Protokoll T-41).
2. **Webhook-Secret** erzeugen und im Passwort-Manager ablegen: `openssl rand -hex 32`.
3. **Secrets beim Worker setzen** (Rechte: `codeslage-tofu-rw` aus der `.env`, Workers Scripts Edit). `wrangler` fragt jeden Wert verdeckt ab:

   ```bash
   cd ~/Developer/codeslage/werkstatt && set -a && . ./.env && set +a && pnpm --filter @codeslage/docs exec wrangler secret put GITHUB_TOKEN --name docs-trigger
   ```

   ```bash
   cd ~/Developer/codeslage/werkstatt && set -a && . ./.env && set +a && pnpm --filter @codeslage/docs exec wrangler secret put WEBHOOK_SECRET --name docs-trigger
   ```

4. **Webhook:** Organisation `codeslage` → **Settings → Webhooks → Add webhook**. Payload URL `https://docs-trigger.codeslage.de/`, Content type `application/json`, Secret aus Schritt 2, SSL verification an, **Just the push event**, Active.
5. **Prüfen:** Webhook → **Recent Deliveries**. Der erste Eintrag ist `ping` mit Antwort `204`. Ein Push auf `main` mit Doku-Änderung bringt `202`, ein Push ohne Doku `204`. `401` heißt: Secret beim Worker und im Webhook verschieden.
6. Ablaufdatum des Tokens in `docs/secrets.md` eintragen und im Kalender vormerken. Erneuern: neuen Token anlegen, Schritt 3 für `GITHUB_TOKEN` wiederholen, alten Token löschen (`token-erneuerung.md`).

Rechte für Tofu: `codeslage-tofu-rw` hat Workers Scripts Edit, `codeslage-tofu-ro` Workers Scripts Read (`docs/secrets.md`, Erweiterung V3). Das reicht für Skript, Custom Domain und das Abschalten der `workers.dev`-Adresse. Eine Route bräuchte zusätzlich „Workers Routes Edit“ auf der Zone; deshalb eine Custom Domain.

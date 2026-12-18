# Runbook: LinkedIn-Zugang für die Content-Pipeline

> Stand: 2026-12-15 (T-10, T-16; Schritte 1–3 werden in T-17 zum ersten Mal ausgeführt und danach bestätigt) · Bezug: `specs/09-content-pipeline/` (AK-9, AK-11, AK-13, AK-14), Plan 09 „Schnittstellen nach außen“, ADR 0017
> Wer: der Inhaber

## 1. Was der Zugang ist, was daran hängt

| Wert                     | Art      | Wo (internes Repo `codeslage/internal`) | Wer bricht, wenn er fehlt oder abläuft                                                                                             |
| ------------------------ | -------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `LINKEDIN_TOKEN`         | Secret   | Actions-Secret                          | `content publish`: fehlt er, Abbruch mit Exit 2; ist er abgelaufen, endet jeder Post `fehlgeschlagen` mit `HTTP 401`, der Lauf rot |
| `LINKEDIN_AUTHOR`        | Variable | Actions-Variable, nur die Kennung       | `content publish` bricht mit Exit 2 ab (fehlt oder als `urn:li:person:…` gesetzt)                                                  |
| `LINKEDIN_TOKEN_EXPIRES` | Variable | Actions-Variable, Datum `JJJJ-MM-TT`    | `content remind` wird rot (fehlt, ungültig, ab 7 Tagen vor Ablauf)                                                                 |
| `PUBLIC_BLOCKLIST`       | Secret   | Actions-Secret                          | `content publish` bricht ab, ohne zu posten (AK-7)                                                                                 |

Der Zugang gilt 60 Tage und lässt sich nicht automatisch verlängern. Er gehört zur LinkedIn-App der Content-Pipeline und darf nur Posts im Namen des Inhabers anlegen (`w_member_social`) und die eigene Kennung lesen (`openid`, `profile`). Alle Werte stehen zusätzlich im Passwortmanager des Inhabers.

## 2. Einmalig: App anlegen (T-17)

1. LinkedIn Developer Portal → **Create app**. Name z. B. „codeslage Content“. LinkedIn verlangt dabei eine LinkedIn-Seite, mit der die App verbunden ist; die Seite von codeslage nehmen oder anlegen.
2. In der App unter **Products** „Share on LinkedIn“ und „Sign In with LinkedIn using OpenID Connect“ hinzufügen. Beide sind ohne Prüfung durch LinkedIn freigeschaltet.
3. Unter **Auth** prüfen, dass die Scopes `openid`, `profile` und `w_member_social` angeboten werden. Weitere Produkte nicht hinzufügen (Least Privilege).

## 3. Zugang erzeugen und eintragen (alle 60 Tage)

1. Developer Portal → **Tools** → OAuth Token Generator: App wählen, Scopes `openid profile w_member_social`, mit dem eigenen Konto bestätigen. Angezeigt werden der Zugang und seine Laufzeit.
2. Ablaufdatum notieren: heutiges Datum plus angezeigte Laufzeit (60 Tage).
3. Nur beim ersten Mal: Kennung lesen, ohne dass der Zugang in der Shell-Historie landet:

   ```sh
   read -rs LI_TOKEN   # Zugang einfügen, Enter
   curl -s -H "Authorization: Bearer $LI_TOKEN" https://api.linkedin.com/v2/userinfo | jq -r .sub
   unset LI_TOKEN
   ```

   Die Ausgabe ist die Kennung für `LINKEDIN_AUTHOR` (nur die Kennung, ohne `urn:li:person:`).

4. Eintragen (der Wert eines Secrets wird abgefragt, nicht in die Shell-Historie):

   ```sh
   gh secret set LINKEDIN_TOKEN -R codeslage/internal
   gh variable set LINKEDIN_TOKEN_EXPIRES -R codeslage/internal --body <JJJJ-MM-TT>
   gh variable set LINKEDIN_AUTHOR -R codeslage/internal --body <Kennung>   # nur beim ersten Mal
   ```

5. Den Lauf „content-remind“ von Hand starten; er muss grün sein. Ist ein Post wegen `HTTP 401` `fehlgeschlagen`, versucht der nächste Lauf von `content publish` es von selbst neu.

## 4. Eintrag `in-arbeit` klären

Ein Eintrag `in-arbeit` heißt: Der Lauf hat LinkedIn aufgerufen, kennt den Ausgang aber nicht (Zeitüberschreitung, `5xx`, Netzfehler). Jeder weitere Lauf ist rot und postet diesen Post nicht, damit er nie doppelt erscheint.

1. Auf LinkedIn unter „Beiträge und Aktivitäten“ des eigenen Profils nachsehen, ob der Post da ist.
2. Den Eintrag auf dem Branch `content-state` von Hand ändern (Post-ID und Werte einsetzen):

   ```sh
   # im Clone des internen Repos; -C holt den Stand des Remote, auch wenn der Branch lokal schon existiert
   git fetch origin content-state && git switch -C content-state origin/content-state
   # zustand.json bearbeiten:
   #   Post ist da:    { "zustand": "veroeffentlicht", "am": "<Zeit>", "kennung": "<urn:li:share:…>", "link": "<Link>" }
   #   Post fehlt:     { "zustand": "fehlgeschlagen", "am": "<Zeit>", "grund": "von Hand geklärt: nicht angelegt" }
   git commit -am "<Post-ID>: von Hand geklärt" && git push origin content-state
   git switch main
   ```

   `am` ist eine Zeit nach ISO 8601, z. B. `2026-12-09T18:02:00Z`; mit einem anderen Wert bricht der nächste Lauf ab und nennt Post-ID und Feld. Die Kennung steht im Link des Posts (`…/feed/update/urn:li:share:…/`). `fehlgeschlagen` führt beim nächsten Lauf zu einem neuen Versuch. Wird der Push abgelehnt, hat inzwischen ein Lauf geschrieben: die Befehle ab `git fetch` wiederholen, nie mit Force pushen.

3. Den nächsten Lauf von `content publish` abwarten oder von Hand starten; er muss grün sein.

## 5. API-Stand (geprüft am 2026-12-15, T-10)

Die Doku-Seiten auf learn.microsoft.com waren aus der Sitzung nicht abrufbar. Quellen sind deshalb die Suche in der LinkedIn-Doku (Seiten „Posts API“, „little Text Format“, „Recent Marketing API Changes“, „3-Legged OAuth Flow“, „Refresh Tokens“) und der offizielle Client `linkedin-developers/linkedin-api-python-client` (`examples/create_posts.py`, `linkedin_api/common/constants.py`). Die Spalte „Quelle“ nennt sie je Zeile. Was nur aus der Suche stammt oder gar nicht belegt ist, bestätigt der erste echte Post (T-17).

| Punkt       | Stand                                                                                                                                                                                                                                                     | Quelle                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Endpunkt    | `POST https://api.linkedin.com/rest/posts`                                                                                                                                                                                                                | Client, Suche                                                                               |
| Header      | `Authorization: Bearer <Zugang>`, `Linkedin-Version: <Jahr><Monat>` (z. B. `202611`), `X-Restli-Protocol-Version: 2.0.0`, `Content-Type: application/json`                                                                                                | Client, Suche                                                                               |
| Text-Post   | `author` (`urn:li:person:<Kennung>`), `commentary`, `visibility: "PUBLIC"`, `distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] }`, `lifecycleState: "PUBLISHED"`                                      | Client                                                                                      |
| —           | `isReshareDisabledByAuthor: false`                                                                                                                                                                                                                        | nicht belegt (aus Doku-Beispielen in Erinnerung); T-17 bestätigt                            |
| Erfolg      | `201`, die Kennung des Posts steht im Header `x-restli-id` (`urn:li:share:…` oder `urn:li:ugcPost:…`)                                                                                                                                                     | Suche; Header-Name auch im Client                                                           |
| —           | Link: `https://www.linkedin.com/feed/update/<Kennung>/`                                                                                                                                                                                                   | nicht belegt; T-17 bestätigt                                                                |
| Textformat  | `commentary` ist „little Text Format“: Die Zeichen `\| { } @ [ ] ( ) < > # \ * _ ~` werden mit `\` maskiert, sonst bricht der Text ab oder wird umgedeutet. Hashtags erscheinen damit als Text                                                            | Suche; T-17 bestätigt                                                                       |
| Versionen   | Eine Version (`Linkedin-Version`) gilt mindestens ein Jahr, dann wird sie abgeschaltet. Der Client nennt die Version an einer Stelle (`LINKEDIN_VERSION` in `tools/content/src/linkedin.ts`); `content remind` wird ab elf Monaten rot, dann anheben (P6) | Suche                                                                                       |
| Zugang      | Gilt 60 Tage; Refresh-Tokens gibt es nur für ausgewählte Partner, nicht für eine Self-Service-App. Darum Erinnerung ab Tag −7 (`content remind`, AK-14) und Erneuern von Hand                                                                             | Suche; T-17 bestätigt (Ablaufdatum beim Erzeugen ablesen)                                   |
| Autor       | Kennung über `GET https://api.linkedin.com/v2/userinfo` (Produkt „Sign In with LinkedIn using OpenID Connect“, `openid profile`), Feld `sub`; Autor ist `urn:li:person:<sub>`                                                                             | Endpunkt im Client; Zuordnung `sub` → Autor nicht belegt, T-17 bestätigt                    |
| Ablehnungen | `401` Zugang abgelaufen oder ungültig, `403` Recht fehlt, `422` Inhalt abgelehnt, `429` zu viele Anfragen; `5xx` und Zeitüberschreitung sind ein unklarer Ausgang                                                                                         | nicht belegt; Einteilung folgt der HTTP-Bedeutung (4xx: Anfrage abgelehnt, nichts angelegt) |

Folgen für den Plan: Der Client maskiert den Text (`linkedin.ts`, T-13) und führt die Version als eine Konstante. `content remind` prüft auch das Alter der Version (Plan-Frage P6, beantwortet am 2026-12-15).

Offen, ohne Folgen für v1 (Notiz vom 2026-12-18): Ob die Posts-API einen Wiederholungsschutz kennt (etwa einen Header `Idempotency-Key`), ist nicht belegt. Der Vermerk `in-arbeit` (ADR 0017) braucht ihn nicht; gäbe es ihn, ließe sich ein unklarer Ausgang später automatisch klären statt von Hand. Vorbild ist der offene MCP-Server von Upload-Post (MIT), der je Upload einen Schlüssel aus den Argumenten bildet und vor dem Posten eine Bestätigung verlangt; beides wirkt dort nur, weil ihr eigener Server den Schlüssel auswertet.

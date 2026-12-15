# Runbook: LinkedIn-Zugang für die Content-Pipeline

> Stand: 2026-12-15 · Entwurf (T-10), vollständig mit T-16 · Bezug: `specs/09-content-pipeline/` (AK-9, AK-11, AK-13, AK-14), Plan 09 „Schnittstellen nach außen“, ADR 0017
> Wer: der Inhaber

## API-Stand (geprüft am 2026-12-15, T-10)

Geprüft über die Suche in der LinkedIn-Doku auf learn.microsoft.com (Seiten „Posts API“, „little Text Format“, „Recent Marketing API Changes“, „3-Legged OAuth Flow“, „Refresh Tokens“) und am offiziellen Client `linkedin-developers/linkedin-api-python-client` (Beispiel `examples/create_posts.py`). Die Doku-Seiten selbst waren aus der Sitzung nicht abrufbar; was nur aus der Suche stammt, ist so markiert und wird beim ersten echten Post (T-17) bestätigt.

| Punkt       | Stand                                                                                                                                                                                                                                                    |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Endpunkt    | `POST https://api.linkedin.com/rest/posts`                                                                                                                                                                                                               |
| Header      | `Authorization: Bearer <Zugang>`, `Linkedin-Version: <Jahr><Monat>` (z. B. `202611`), `X-Restli-Protocol-Version: 2.0.0`, `Content-Type: application/json`                                                                                               |
| Text-Post   | `author` (`urn:li:person:<Kennung>`), `commentary`, `visibility: "PUBLIC"`, `distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] }`, `lifecycleState: "PUBLISHED"`, `isReshareDisabledByAuthor: false` |
| Erfolg      | `201`, die Kennung des Posts steht im Header `x-restli-id` (`urn:li:share:…` oder `urn:li:ugcPost:…`); Link: `https://www.linkedin.com/feed/update/<Kennung>/`                                                                                           |
| Textformat  | `commentary` ist „little Text Format“: Die Zeichen `\| { } @ [ ] ( ) < > # \ * _ ~` werden mit `\` maskiert, sonst bricht der Text ab oder wird umgedeutet (Suche; T-17 bestätigt)                                                                       |
| Versionen   | Eine Version (`Linkedin-Version`) gilt mindestens ein Jahr, dann wird sie abgeschaltet. Der Client nennt die Version an einer Stelle; sie wird spätestens nach elf Monaten angehoben                                                                     |
| Zugang      | Gilt 60 Tage; Refresh-Tokens gibt es nur für ausgewählte Partner, nicht für eine Self-Service-App. Darum Erinnerung ab Tag −7 (`content remind`, AK-14) und Erneuern von Hand                                                                            |
| Autor       | Kennung über `GET https://api.linkedin.com/v2/userinfo` (Produkt „Sign In with LinkedIn using OpenID Connect“, `openid profile`), Feld `sub`; Autor ist `urn:li:person:<sub>` (Suche nennt die Zuordnung nicht ausdrücklich; T-17 bestätigt)             |
| Ablehnungen | `401` Zugang abgelaufen oder ungültig, `403` Recht fehlt, `422` Inhalt abgelehnt (auch Duplikat), `429` zu viele Anfragen; `5xx` und Zeitüberschreitung sind ein unklarer Ausgang                                                                        |

Folgen für den Plan: Maskieren des Textes im Client (`linkedin.ts`, T-13) und die Version als eine Konstante mit Datum, die `content remind` ebenfalls prüft (offen, Frage an den Inhaber).

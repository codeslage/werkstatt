# ADR 0017 – Veröffentlichung auf LinkedIn: Actions im internen Repo, Merge-Konto, höchstens einmal

> Status: **Vorgeschlagen** (mit `specs/09-content-pipeline/plan.md`) · Stand: 2026-12-05
> Bezug: `specs/09-content-pipeline/spec.md` (G4, G5, G9, AK-8 bis AK-14, Frage 19, Frage 20), ADR 0009, Constitution III, IX, XVI

## Kontext

Abgenommene Posts sollen ohne Server zum Zeitpunkt erscheinen, nur nach Merge durch den Inhaber und nie doppelt. Im Tarif Free gibt es für private Repos keine Branch-Regeln; `main` ist dort technisch nicht gegen fremde Merges gesperrt. Actions in privaten Repos verbrauchen Minuten aus einem Freikontingent von 2.000 im Monat.

## Optionen

| Frage            | Gewählt                                                                                                                                                          | Verworfen                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Freigabe sichern | Prüfung beim Gebrauch: PR vom Inhaber gemergt, ohne Auto-Merge; für die Ablage in `werkstatt` Pflicht-Check vor dem Merge; Sperre gegen Merge-Befehle für Claude | Branch-Regel (nur mit GitHub Team, Kosten); reine Absprache (nicht prüfbar)                                                                            |
| Doppelte Posts   | Vermerk „in Arbeit“ auf Branch `content-state` vor dem Aufruf, nie automatisch wiederholen                                                                       | Status nur auf `main` (Lücke bis zum Merge eines Status-PRs, der dann automatisch gemergt werden müsste); direkter Push auf `main` (gegen Artikel III) |
| Zeitplan         | alle 15 min von 14:00 bis 21:45 UTC (Abendfenster 16:00–22:45 deutscher Zeit, Sommer und Winter) + bei jedem Merge von Posts                                     | alle 15 min rund um die Uhr (≈ 2.900 Minuten, über dem Freikontingent)                                                                                 |
| Benachrichtigung | roter Lauf mit Grund → Mail von GitHub (wie T-41)                                                                                                                | eigene Mail über SMTP (Secret, mehr Aufwand); Fallback, falls der Grund in der Mail fehlt                                                              |
| Schnittstelle    | LinkedIn Posts-API mit `w_member_social`, Zugang 60 Tage, Erinnerung ab Tag −7                                                                                   | Werkzeuge Dritter (G1)                                                                                                                                 |

## Entscheidung

Wie in der Spalte „Gewählt“. Der Zustands-Branch ist die einzige Quelle für „veröffentlicht“; den Status in der Post-Datei trägt `/post` in einem PR nach, den der Inhaber mergt. Es gibt keinen automatisch gemergten PR. Zustände je Post: `in-arbeit`, `veroeffentlicht`, `fehlgeschlagen` (neuer Versuch erlaubt), `verworfen` (mehr als 24 h nach dem Zeitpunkt abgenommen).

Grenze: Claude arbeitet mit dem GitHub-Konto des Inhabers. Ein direkter Merge durch Claude ist für GitHub nicht von einem Merge des Inhabers zu unterscheiden; dagegen stehen die Prozessregel und die Sperre in `.claude/settings.json`.

## Folgen

- Variablen `OWNER_LOGIN`, `LINKEDIN_AUTHOR`, `LINKEDIN_TOKEN_EXPIRES` und Secrets `LINKEDIN_TOKEN` und `PUBLIC_BLOCKLIST` im internen Repo; Erneuern des Zugangs alle 60 Tage nach Runbook.
- Die Workflows installieren `gitleaks` und rufen die Öffentlich-Prüfung mit `--require-blocklist` auf.
- Ein Vermerk `in-arbeit` mit unklarem Ausgang braucht eine Prüfung von Hand nach Runbook; bis dahin sind die Läufe rot.
- Actions-Minuten im privaten Repo erscheinen in `docs/kosten.md`.

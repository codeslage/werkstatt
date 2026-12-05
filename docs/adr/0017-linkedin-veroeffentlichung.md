# ADR 0017 – Veröffentlichung auf LinkedIn: Actions im internen Repo, Merge-Konto, höchstens einmal

> Status: **Vorgeschlagen** (mit `specs/09-content-pipeline/plan.md`) · Stand: 2026-12-05
> Bezug: `specs/09-content-pipeline/spec.md` (G4, G5, G9, AK-8 bis AK-14, Frage 19, Frage 20), ADR 0009, Constitution III, IX, XVI

## Kontext

Abgenommene Posts sollen ohne Server zum Zeitpunkt erscheinen, nur nach Merge durch den Inhaber und nie doppelt. Im Tarif Free gibt es für private Repos keine Branch-Regeln; `main` ist dort technisch nicht gegen fremde Merges gesperrt. Actions in privaten Repos verbrauchen Minuten aus einem Freikontingent von 2.000 im Monat.

## Optionen

| Frage            | Gewählt                                                                                    | Verworfen                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Freigabe sichern | Veröffentlichungslauf prüft, dass der PR zum Merge-Commit vom Inhaber gemergt wurde        | Branch-Regel (nur mit GitHub Team, Kosten); reine Absprache (nicht prüfbar)                              |
| Doppelte Posts   | Vermerk „in Arbeit“ auf Branch `content-state` vor dem Aufruf, nie automatisch wiederholen | Status nur auf `main` (Lücke bis zum Merge des Status-PRs); direkter Push auf `main` (gegen Artikel III) |
| Zeitplan         | alle 15 min von 15:00 bis 21:45 UTC + bei jedem Merge von Posts                            | alle 15 min rund um die Uhr (≈ 2.900 Minuten, über dem Freikontingent)                                   |
| Benachrichtigung | roter Lauf mit Grund → Mail von GitHub (wie T-41)                                          | eigene Mail über SMTP (Secret, mehr Aufwand); Fallback, falls der Grund in der Mail fehlt                |
| Schnittstelle    | LinkedIn Posts-API mit `w_member_social`, Zugang 60 Tage, Erinnerung ab Tag −7             | Werkzeuge Dritter (G1)                                                                                   |

## Entscheidung

Wie in der Spalte „Gewählt“. Der Status-PR nach einer Veröffentlichung darf automatisch gemergt werden, weil er nichts veröffentlicht; bis dahin gilt der Zustands-Branch.

## Folgen

- Variablen `OWNER_LOGIN`, `LINKEDIN_AUTHOR`, `LINKEDIN_TOKEN_EXPIRES` und Secret `LINKEDIN_TOKEN` im internen Repo; Erneuern alle 60 Tage nach Runbook.
- Ein Vermerk „in Arbeit“ ohne Ergebnis (Abbruch zwischen Aufruf und Rückschreiben) braucht eine Prüfung von Hand; dafür kommt eine Mail.
- Actions-Minuten im privaten Repo erscheinen in `docs/kosten.md`.

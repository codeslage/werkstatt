# ADR 0016 – Content-Pipeline: Code und Rollen öffentlich, Daten privat, KI nur in der Sitzung

> Status: **Angenommen** am 2026-12-05 (mit `specs/09-content-pipeline/plan.md`) · Stand: 2026-12-05
> Bezug: `specs/09-content-pipeline/spec.md` (G10–G13, AK-5, AK-17, AK-20), Constitution IX, XI, XII, XIII

## Kontext

Entwürfe sollen bis zum Post intern bleiben (G10), die Entstehung danach öffentlich werden (AK-17). KI-Arbeit läuft in v1 nur auf Anstoß des Inhabers in einer Claude-Code-Sitzung (G11), ohne API-Schlüssel. Die Pipeline ist zugleich Schaufenster und soll für Kunden wiederverwendbar sein.

## Optionen

|                                                | A: alles in `internal`        | B: alles in `werkstatt` | C: Code und Rollen in `werkstatt`, Daten in `internal`         |
| ---------------------------------------------- | ----------------------------- | ----------------------- | -------------------------------------------------------------- |
| Entwürfe privat (G10)                          | ✅                            | ❌                      | ✅                                                             |
| Schaufenster, XIII                             | ❌ Code unsichtbar            | ✅                      | ✅                                                             |
| Prüfungen der werkstatt-CI (Lint, Knip, Tests) | nur teilweise (CWK-Regelteil) | ✅                      | ✅ für den Code                                                |
| Aufwand                                        | gering                        | gering                  | etwas mehr: Workflows im internen Repo checken `werkstatt` aus |

## Entscheidung

**C.** `tools/content` (CLI, ohne neue Pakete) und die Rollen der Redaktionskonferenz liegen öffentlich in `werkstatt`. Posts, Entwürfe, Interview-Antworten, Styleguide, Beispieltexte, Laufprotokolle und der Veröffentlichungs-Zustand liegen in `codeslage/internal`. Der Befehl `/post` liegt im internen Repo und führt die Rollen als Subagents mit eigenem Kontext aus. Workflows rufen keine KI auf.

## Folgen

- Eine Sitzung für `/post` braucht beide Repos.
- Der Befehl steht nicht im CWK-Manifest und wird nicht in Projekt-Repos verteilt.
- Ein automatischer Anstoß ohne Sitzung (später) bräuchte einen API-Schlüssel, ein Kostenlimit und einen neuen Eintrag in `docs/dsgvo.md`.

# Change: Änderungsklassen heißen Mini · Change · Vorhaben

> Klasse: **Change** · Status: **Entwurf** · Stand: 2026-11-26
> Bezug: `CONSTITUTION.md` (v1.1.1), `docs/prozess/aenderungsklassen.md`, `docs/prozess/governance.md` („Änderungen“, „Versionierung der Constitution“)
> Notfall: nein

**Einstufung Change:** Die Änderung betrifft die Constitution (nur Formulierung), Prozessdokumente, Vorlagen und Befehle. Inhaltlich ändert sich keine Regel. Laut `governance.md` braucht sie einen PR mit Begründung und die ausdrückliche Freigabe des Inhabers, weil die Constitution berührt ist.

## Ziel

Die Buchstaben M, K und V sagen dem Inhaber beim Lesen zu wenig, vor allem „K“. Die Klassen heißen künftig **Mini · Change · Vorhaben**. „Change“ passt zu `/change` und zur Change-Seite in `changes/`; „Änderung“ wurde verworfen, weil jede Klasse eine Änderung ist (Entscheidung des Inhabers vom 2026-11-26).

## Änderung

| Datei                                                                                        | Änderung                                                                                                   |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `CONSTITUTION.md`                                                                            | Tabelle „Verbindliche Prozesse“: „(Mini · Change · Vorhaben)“; Version **1.1.1** (PATCH, nur Formulierung) |
| `docs/prozess/aenderungsklassen.md`                                                          | Klassentabelle, Befehle, Untergrenzen, Dependabot, Notfall; neuer Absatz „Frühere Namen“                   |
| `CLAUDE.md`, `cwk/files/CLAUDE.md`                                                           | Orientierung, Befehlstabelle, „Vor jeder Änderung“ Schritt 1 und 2                                         |
| `docs/prozess/sdd-ablauf.md`, `code-review.md`, `release.md`                                 | Klassenbezüge, Ablage-Tabelle der Reviews, Merge-Regel                                                     |
| `.claude/commands/` (`change`, `hotfix`, `sdd-retro`, `sdd-verify`), Agent `code-reviewer`   | Klassenbezüge                                                                                              |
| `specs/_vorlagen/change.md`, `.github/pull_request_template.md`                              | „Klasse: **Change**“ bzw. „Mini · Change · Vorhaben“                                                       |
| `CHANGELOG.md`                                                                               | Pflege-Regel im Kopf, neuer Eintrag                                                                        |
| offene Change-Seiten `2026-11-22-schlanke-steuerung.md`, `2026-11-26-abnahmetests-zuerst.md` | Kopf und Einstufung                                                                                        |
| `docs/runbooks/token-erneuerung.md`                                                          | „Klasse Mini“                                                                                              |

**Bewusst nicht geändert** (Entscheidung des Inhabers): abgeschlossene Unterlagen wie ältere Change-Seiten, Reviews, Protokolle, `zeiten.md`, Retros und ältere Changelog-Einträge. Sie sind Nachweise und behalten M, K und V; `aenderungsklassen.md` erklärt die Zuordnung (M = Mini, K = Change, V = Vorhaben).

**Projekt-Repos:** Der CWK-Sync bringt die neuen Namen mit. Ältere Change-Seiten dort bleiben gültig, der Absatz „Frühere Namen“ erklärt sie.

## Risiko & Rückweg

- **Uneinheitliche Begriffe:** Eine übersehene Fundstelle nennt noch einen Buchstaben. Folge gering, weil „Frühere Namen“ die Zuordnung erklärt. Geprüft per Suche über alle geltenden Regeln.
- **Rückweg:** Revert, Constitution zurück auf 1.1.0.

## Nachweis

| Prüfung                                                                                                     | Testart               | Ergebnis                 |
| ----------------------------------------------------------------------------------------------------------- | --------------------- | ------------------------ |
| Suche nach „Klasse M/K/V“, „M · K · V“, „mindestens K“ u. a. in Constitution, Prozessen, Befehlen, Vorlagen | manuell (`grep`)      | ✅ keine Fundstelle mehr |
| Format, Rechtschreibung, Lint, Typecheck, Tests, knip, Modulgrenzen, Spec-Check                             | automatisiert (lokal) | ✅                       |

## Constitution-Kurzcheck

- I ✅ Klassen und Prozesse unverändert, nur benannt
- XII ✅ Doku im selben PR angepasst

## Review

## Freigabe

Freigegeben durch den Inhaber am: JJJJ-MM-TT (Klassennamen und Constitution 1.1.1 im Chat am 2026-11-26 entschieden; Freigabe der Change-Seite steht aus)

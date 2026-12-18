# Change: Prozess schlanker, Runde 1 – Modellwahl, Arbeitszeit, Retro-Pflicht

> Klasse: **K** (Prozessänderung nach `docs/prozess/governance.md`) · Status: **Entwurf** · Stand: 2026-12-18
> Bezug: `CONSTITUTION.md` (v1.1.0), `docs/prozess/governance.md`, Retro 06 (Vorschläge 1, 2, 3, 5), PR #65 (Prozessteil), Vorhaben 10 (Spec, PR #127)
> Notfall: nein

## Ziel

Der Prozess soll weniger Tokens kosten und mehrere Modelle nutzen können. Erste von mehreren kleinen Runden: Was jetzt ohne Änderung der Constitution geht. Den kürzeren Constitution-Check (MINOR 1.2.0) und 5 statt 8 Stufen bringen spätere Runden.

## Änderung

- **Modellwahl** (`sdd-ablauf.md`, Vorlage `tasks.md`, `/sdd-tasks`, `/sdd-analyze`, `/sdd-implement`): je Task Modell, Ausweichmodell und Begründung. Regeln: Leiter vom günstigen zum starken Modell (zwei rote Versuche, dann Ausweichen), Daten bestimmen den Anbieter (Secrets nur lokal), bei gleichwertigen Modellen entscheidet das verbleibende Kontingent, zweite Meinung bei sehr schwieriger Logik und Risiko-PRs. Die konkrete Zuordnung steht persönlich in `claude-config/modelle.md`, damit Projekt-Repos keine Annahmen über bestimmte Modelle übernehmen (Artikel XIII).
- **Zeiterfassung nur Arbeitszeit** (`sdd-ablauf.md`, Vorlagen `zeiten.md`, `retro.md`, `tasks.md`, alle `/sdd-*`): Warten auf den Inhaber zählt nicht mehr, Spalte „Modell“ statt „Art“, kein Soll und Ist je Task. Geschätzt wird nur grob je Vorhaben (Constitution XIV bleibt erfüllt).
- **Schlanke Steuerung in Stufe 6** (Prozessteil aus PR #65, ohne das Werkzeug `tools/sdd-dirigent`, weil T3 Code Sitzungen je Task schon startet; Artikel XI): je Task eine frische Sitzung mit Kontextpaket, Review je PR-Gruppe, Verify meldet nur.
- **Retro-Vorschläge werden umgesetzt** (`sdd-ablauf.md`, Vorlage `retro.md`, `/sdd-retro`, `/sdd-specify`): jeder Vorschlag ja, nein oder vertagt bis Datum; jedes „ja“ wird Change oder Task; Stufe 1 legt überfällige Vorschläge vor.
- **Retro 06, Vorschläge 1, 2, 5** (`release.md`, `code-review.md`): Merge nur auf geprüftem Head (`--match-head-commit`), Pflicht-Checks erst per PR, dann Branch-Schutz umstellen, Branch mit offenem PR per Merge statt Rebase aktualisieren.
- **Codex als Dienstleister** in `docs/dsgvo.md` (ohne DPA, wie Anthropic, solange nur Daten des Inhabers) und `docs/kosten.md` (Betrag offen); lokale Modelle als Nicht-Dienstleister erklärt.

## Daten

Aus `specs/*/zeiten.md` und den Retros 04 und 06: Die Schätzungen lagen rund dreimal zu hoch (50 h Soll gegenüber 14,4 h Ist; 35,75 h gegenüber 12,0 h). Wartezeit war in 06 größer als die Arbeit (373 zu 350 min) und verzerrte 05 durch Nächte (2.337 min). Von 6 Vorschlägen der Retro 06 waren nach drei Wochen 5 nicht umgesetzt. Review-Dateien haben in 4 Vorhaben 140.000 Wörter, Spec, Plan und Tasks zusammen 41.000.

## Risiko & Rückweg

- Laufende Vorhaben (05, 09) haben noch Tasks ohne Modell und `zeiten.md` mit Wartezeit-Zeilen. Sie laufen im alten Format zu Ende; neue Zeilen folgen der neuen Vorlage.
- Werkzeuge außer Claude Code lesen `CLAUDE.md` und die Befehle nicht von selbst. Bis Vorhaben 10 eine neutrale Regeldatei liefert, nennt der Auftrag an andere Modelle die Regeldateien ausdrücklich.
- Die Prozessdokumente gehen per CWK-Sync in die Projekt-Repos. Rückweg: Revert dieses PRs, danach erneuter Sync.

## Nachweis

| Prüfung                                                                                  | Testart          | Ergebnis |
| ---------------------------------------------------------------------------------------- | ---------------- | -------- |
| Keine Verweise mehr auf Wartezeit-Zeilen und Soll je Task in Prozess, Vorlagen, Befehlen | manuell (`grep`) |          |
| Format, Rechtschreibung, Lint, Tests, Spec-Check, Öffentlich-Scan                        | automatisiert    |          |
| Review durch `code-reviewer`                                                             | Agent            |          |

## Constitution-Kurzcheck

- ✅ I, III – Prozessänderung per PR nach `governance.md`, kleine Runde.
- ✅ VIII – Codex vor dem weiteren Einsatz in `dsgvo.md`; Secrets nur lokal.
- ✅ IX – Gates und Freigaben gelten für jedes Modell gleich.
- ✅ XI – kein neues Werkzeug (`sdd-dirigent` entfällt).
- ✅ XIV – Ist weiter gemessen, Soll grob je Vorhaben.

## Arbeitszeit

Modell: Claude Opus 5.5

## Review

## Freigabe

Freigabe durch den Inhaber ausstehend.

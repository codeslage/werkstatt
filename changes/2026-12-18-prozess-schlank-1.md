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

| Prüfung                                                                                  | Testart          | Ergebnis                                    |
| ---------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------- |
| Keine Verweise mehr auf Wartezeit-Zeilen und Soll je Task in Prozess, Vorlagen, Befehlen | manuell (`grep`) | ✅ keine Treffer (vom Review nachvollzogen) |
| Format, Rechtschreibung, Lint, Tests, Spec-Check, Öffentlich-Scan                        | automatisiert    |                                             |
| Review durch `code-reviewer`                                                             | Agent            |                                             |

## Constitution-Kurzcheck

- ✅ I, III – Prozessänderung per PR nach `governance.md`, kleine Runde.
- ✅ VIII – Codex vor dem weiteren Einsatz in `dsgvo.md`; Secrets nur lokal.
- ✅ IX – Gates und Freigaben gelten für jedes Modell gleich.
- ✅ XI – kein neues Werkzeug (`sdd-dirigent` entfällt).
- ✅ XIV – Ist weiter gemessen, Soll grob je Vorhaben.

## Modell und Arbeitszeit

Modell: Claude Opus 5.5 (Ausweichen: Claude Sonnet 5.5). Review: `code-reviewer` (Claude, frischer Kontext).

| Was                                  | Modell          | Start            | Ende             | Dauer |
| ------------------------------------ | --------------- | ---------------- | ---------------- | ----- |
| Umsetzung, Prüfung, Review, Behebung | Claude Opus 5.5 | 2026-12-18 12:15 | 2026-12-18 12:50 | 0:35  |

Start geschätzt (vor Einführung der Regel nicht per `date` abgelesen); Vorarbeit (Analyse, Modellvergleich) nicht mitgezählt.

## Review

Ergebnis des Agents `code-reviewer` (unverändert, Durchlauf 1 auf `57eab84`):

> Ergebnis: ✅ mergebar. Es gibt keine offenen 🔴. Weil `docs/prozess/` geändert wird, braucht der Merge die Freigabe des Inhabers (`governance.md`, `release.md`).

| #   | Grad | Datei:Zeile                                                                                                | Befund                                                                                                                                                                                                                                                                   | Fehlerfall                                                                                                                                                                                                                                            | Artikel      |
| --- | ---- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1   | 🟡   | `specs/06-webseite/retro.md:93–98`                                                                         | Der Change setzt die Vorschläge 1, 2, 3 und 5 der Retro 06 um. In `retro.md` stehen sie aber weiter auf „offen“. Die neue Regel in `sdd-ablauf.md:36` verlangt dagegen, dass jedes „ja“ mit Verweis in `retro.md` nachverfolgt wird und dass es „offen“ nicht mehr gibt. | Beim nächsten `/sdd-specify` listet Schritt 7 alle nicht umgesetzten Retro-Vorschläge. Die vier umgesetzten Vorschläge erscheinen dort als offen und werden dem Inhaber als „überfällig“ vorgelegt. Vorschlag 4 (E2E-Ports) bleibt ohne Entscheidung. | XII          |
| 2   | 🟡   | `specs/_vorlagen/change.md`, `.claude/commands/change.md`; `changes/2026-12-18-prozess-schlank-1.md:46–48` | `aenderungsklassen.md:40` verlangt die Modellwahl jetzt in jeder Klasse. Vorlage und Befehl für Klasse K haben aber kein Feld für Modell oder Arbeitszeit. Die Change-Seite selbst fügt einen Abschnitt „Arbeitszeit“ mit „Modell:“ hinzu, den die Vorlage nicht kennt.  | Ein neuer `/change` entsteht aus der Vorlage ohne Modellangabe. K-Änderungen fehlen dann in der Auswertung „Modelle“ der Retro, und Change-Seiten haben uneinheitliche Abschnitte. Die Vorlage geht per CWK-Sync in alle Projekt-Repos.               | XII, XIV     |
| 3   | ⚪   | `docs/prozess/sdd-ablauf.md:32` vs. `docs/prozess/code-review.md:24`                                       | Die beiden Dokumente nennen unterschiedliche Risiko-PRs für eine zweite Meinung: `sdd-ablauf.md` „Auth, Datenverlust, Migrationen“, `code-review.md` zusätzlich „Nebenläufigkeit“.                                                                                       | Bei einem PR mit Nebenläufigkeit sieht `code-review.md` eine zweite Meinung vor, `sdd-ablauf.md` nicht. Beide sind Prozessdokumente gleichen Rangs, und der Widerspruch ist nicht auflösbar.                                                          | –            |
| 4   | ⚪   | `docs/prozess/code-review.md:23`                                                                           | Hier steht weiter „Behoben werden die Befunde von der schreibenden Sitzung“. Nach `sdd-ablauf.md:34` bearbeitet eine Sitzung aber genau eine Task oder einen PR-Abschluss. Die schreibende Sitzung einer Task gibt es beim Review je PR-Gruppe nicht mehr.               | Wer nach einem Review mit 🔴 der Regel folgt, sucht eine Sitzung, die schon beendet ist. Es fehlt der Hinweis, dass die Sitzung für den PR-Abschluss behebt.                                                                                          | –            |
| 5   | ⚪   | `.claude/commands/sdd-implement.md:10`                                                                     | „Wenn doch: abbrechen“ wurde zu „Wenn nicht: abbrechen“. Die Change-Seite führt diese Änderung nicht auf. Nach dem verneinten Satz („keine offenen Lücken“) ist „Wenn nicht“ doppeldeutig.                                                                               | Ein Modell kann „Wenn nicht“ auf „keine Lücken“ beziehen und genau dann abbrechen, wenn die Analyse sauber ist.                                                                                                                                       | XV (Auftrag) |
| 6   | ⚪   | `claude-config/modelle.md` (eingebunden über `claude-config/CLAUDE.md:26`)                                 | Die Zuordnung wird in jedem Projekt geladen. Die Einschränkung, dass Cloud-Modelle ohne DPA nur Daten des Inhabers verarbeiten dürfen (`docs/dsgvo.md`), steht aber nur im Projektprozess.                                                                               | In einem Repo ohne diesen Prozess, in dem Daten Dritter liegen, empfiehlt die Tabelle für UI-Arbeit trotzdem ein OpenAI-Modell aus einem Consumer-Tarif. Ein Satz in `modelle.md` würde das abdecken.                                                 | VIII         |
| 7   | ⚪   | `docs/kosten.md:3`                                                                                         | Der Inhalt ist geändert (neue Zeile ChatGPT Plus), die Kopfzeile steht aber noch auf „Stand: 2026-11-26“. `dsgvo.md` wurde dagegen nachgezogen.                                                                                                                          | Die Seite zeigt einen veralteten Stand.                                                                                                                                                                                                               | XII          |
| 8   | ⚪   | `changes/2026-12-18-prozess-schlank-1.md:32–36`                                                            | Die Spalte „Ergebnis“ im Nachweis ist noch leer.                                                                                                                                                                                                                         | Bei einer Freigabe im jetzigen Zustand gibt es keinen festgehaltenen Nachweis (siehe unten).                                                                                                                                                          | II           |

Checkliste des Agents: Auftrag ✅ · Korrektheit ✅ · Tests ✅ · Eingaben – · Sicherheit ✅ · Datenschutz ✅ · Mensch im Loop ✅ · Zerstörerisches ✅ · Code-Qualität ✅ · Abhängigkeiten – · Fehler – · Doku ❌ (Befunde 1 und 2). Eigene Prüfungen des Agents: `grep` nachvollzogen; Format, Rechtschreibung, Lint, Typecheck, Knip, Spec-Check, Tests 629/629 grün; Öffentlich-Scan ohne Fund (ohne Sperrliste; mit Sperrliste lokal nachgeholt, ohne Fund).

**Nachtrag:** Alle 8 Befunde im zweiten Commit behoben: Retro 06 mit Entscheidungen und Verweisen (1), Abschnitt „Modell und Arbeitszeit“ in Vorlage und `/change` (2), Nebenläufigkeit in `sdd-ablauf.md` (3), Behebung durch die Sitzung für den PR-Abschluss (4), „Wenn doch“ wiederhergestellt (5), Daten Dritter in `modelle.md` (6), Stand in `kosten.md` (7), Nachweis ausgefüllt (8).

## Freigabe

Freigabe durch den Inhaber ausstehend.

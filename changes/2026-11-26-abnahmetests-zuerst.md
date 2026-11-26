# Change: Abnahmetests zuerst durch den Agent `test-autor`

> Klasse: **Change** · Status: **Entwurf** · Stand: 2026-11-26
> Bezug: `CONSTITUTION.md` (v1.1.0, Artikel II und XI), `docs/prozess/sdd-ablauf.md`, `docs/prozess/code-review.md`, `docs/prozess/governance.md` („Änderungen“), `changes/2026-11-22-schlanke-steuerung.md`
> Notfall: nein

**Einstufung Change:** Die Änderung betrifft Prozessdokumente, Vorlagen, `/sdd-*`-Befehle, einen Agent und `tools/sdd-dirigent`, bringt aber keine neuen AKs für Nutzer. Laut `governance.md` braucht sie einen PR mit Begründung und die Freigabe des Inhabers. Sie baut auf der schlanken Steuerung auf und liegt auf demselben Branch.

## Ziel

In allen Läufen der Messreihe zur schlanken Steuerung (Kanban-Testvorhaben, acht Läufe) haben Tests, Reviews und Verify Lücken in der **Oberfläche** übersehen, z. B. einen fehlenden Löschen-Knopf und einen Doppelklick, der doppelt anlegt. Erst die Abnahme im Browser fand sie. Ursache: Der Umsetzer schreibt seine Tests selbst und prüft damit nur, was er ohnehin gebaut hat. Künftig schreibt ein eigener Agent die Abnahmetests vor der Umsetzung, nur aus Spec und Plan, und der Umsetzer entwickelt dagegen.

## Änderung

| Datei                                                            | Änderung                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.claude/agents/test-autor.md` (neu)                             | schreibt je PR-Gruppe die Abnahmetests aus AKs und Plan-Schnittstellen, sieht keinen Anwendungscode, Browser-Test für jedes Oberflächen-AK, Tests zunächst rot aus dem richtigen Grund, Ausgabe als Zuordnung AK → Test                                           |
| `docs/prozess/sdd-ablauf.md`                                     | Stufe 6 mit Gate „⛔ Abnahmetests freigegeben“ je PR-Gruppe, neue Regel „Abnahmetests zuerst“ mit Übergang für laufende Vorhaben                                                                                                                                  |
| `docs/prozess/code-review.md`, `.claude/agents/code-reviewer.md` | Prüfpunkt 3: freigegebene Abnahmetests unverändert oder Änderung mit AK-Bezug freigegeben; Reviewer führt den Befehl der Abnahmetests aus                                                                                                                         |
| `.claude/commands/sdd-implement.md`                              | neuer Auftrag `abnahmetests PR-xx`; `T-xx` entwickelt gegen die freigegebenen Tests und ändert sie nicht; `review PR-xx` erst, wenn die Abnahmetests grün sind                                                                                                    |
| `.claude/commands/sdd-plan.md`, `specs/_vorlagen/plan.md`        | Abschnitt „Abnahmetests“: Werkzeug für API und Browser, Ort, eigener Befehl, CI-Job, neue Abhängigkeit nur mit Begründung; Schnittstellen genau genug, um ohne Code zu testen                                                                                     |
| `.claude/commands/sdd-tasks.md`, `specs/_vorlagen/tasks.md`      | Abschnitt „Abnahmetests“ mit Freigabe je PR-Gruppe (Dateien, Befehl, Status ⬜/📝/✅, Freigabe-Commit), Zuordnung AK → Test, Änderungen an Abnahmetests; neue Prüfungen in der Analyse                                                                            |
| `.claude/commands/sdd-analyze.md`                                | prüft Abnahmetest-Zeilen, Browser-Test je Oberflächen-AK, Festlegungen im Plan                                                                                                                                                                                    |
| `.claude/commands/sdd-verify.md`, `specs/_vorlagen/retro.md`     | jedes AK über einen benannten Test; „manuell, implizit abgedeckt“ gilt nicht; manuell nur mit Grund und Protokoll                                                                                                                                                 |
| `specs/_vorlagen/spec.md`                                        | Nachweis „automatisiert (Oberfläche)“ markiert AKs, die einen Browser-Test brauchen                                                                                                                                                                               |
| `tools/sdd-dirigent/`                                            | vor den Tasks: Sitzung `abnahmetests PR-xx`, dann Ende mit Code 4 bis zur Freigabe; nach jeder Task Prüfung, dass die freigegebenen Testdateien seit dem Freigabe-Commit unverändert sind; vor dem Review Befehl der Abnahmetests; liest `tasks.md` vom PR-Branch |
| `cwk/manifest.json`                                              | neuer Agent wird an Projekt-Repos verteilt                                                                                                                                                                                                                        |

**Bewusst nicht geändert:** Constitution (Artikel II verlangt schon „Tests vor oder mit dem Code“ und „Tests nicht abschwächen“; die Regel konkretisiert das), die Abnahme durch den Inhaber im Browser (bleibt Pflicht, wird aber kürzer), Gates der Stufen 1–5 und 7.

**Übergang:** Die Regel gilt für Vorhaben, deren `tasks.md` den Abschnitt „Abnahmetests“ hat. Laufende Vorhaben (z. B. `06-webseite`) und Projekt-Repos mit älterem `tasks.md` bleiben beim bisherigen Ablauf; `tools/sdd-dirigent` erkennt das am fehlenden Abschnitt. Erster Einsatz: das nächste neue Vorhaben.

**Ablauf im Dirigenten:**

```sh
node tools/sdd-dirigent/src/cli.ts 07-beispiel PR-01   # schreibt Abnahmetests, endet mit Code 4
# Inhaber gibt frei → in tasks.md Status ✅ und „2026-12-01, <commit>“ eintragen, committen
node tools/sdd-dirigent/src/cli.ts 07-beispiel PR-01   # Tasks, Schutzprüfung, Abnahmetests, Review
```

## Risiko & Rückweg

- **Mehr Kosten vor der Umsetzung:** eine zusätzliche Sitzung je PR-Gruppe. Dem stehen gesparte Nacharbeit nach der Abnahme und kürzere Reviews gegenüber. Wird im ersten Vorhaben gemessen (siehe Nachweis).
- **Tests gegen unklare Schnittstellen:** Ohne Code kann der Agent nur testen, was der Plan festlegt. Die Analyse prüft das; Lücken gehen zurück in Stufe 3.
- **Ein Abnahmetest ist falsch:** Der Umsetzer hält an und meldet; geändert wird nur mit AK-Bezug und Freigabe, danach gilt ein neuer Freigabe-Commit.
- **Zusätzliche Wartezeit am Gate:** je PR-Gruppe eine Freigabe mehr. Die Zuordnung AK → Test hält sie kurz.
- **Rückweg:** Revert. Ohne Abschnitt „Abnahmetests“ in `tasks.md` läuft alles wie vorher.

## Nachweis

| Prüfung                                                                                  | Testart                                                             | Ergebnis |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | -------- |
| Abschnitt „Abnahmetests“ lesen, Status, Freigabe-Commit, nächster Schritt, Kontextpaket  | automatisiert (`tools/sdd-dirigent/test/abnahme.test.ts`, 11 Tests) | ✅       |
| bestehende Dirigent-Tests unverändert grün                                               | automatisiert (`tools/sdd-dirigent/test/plan.test.ts`, 15 Tests)    | ✅       |
| `--dry-run` mit den neuen Vorlagen                                                       | manuell                                                             | ✅       |
| Typecheck, Lint, Formatierung, Rechtschreibung, knip, Modulgrenzen                       | automatisiert (lokal)                                               | ✅       |
| echter Lauf mit `claude -p` (Code 4 am Gate, Schutzprüfung nach Task, Befehl vor Review) | manuell, im ersten Vorhaben                                         | offen    |
| Kosten des Agenten je PR-Gruppe gegenüber gesparter Nacharbeit und Review-Aufwand        | Messung im ersten Vorhaben                                          | offen    |

## Constitution-Kurzcheck

- I ✅ SDD-Ablauf bleibt, ein Gate kommt hinzu
- II ✅ Tests vor dem Code, Abnahmetests nicht abschwächen, jedes AK mit Test
- IX ✅ Inhaber gibt Abnahmetests und Abnahme frei; der Dirigent merged nie
- XI ✅ keine neue Abhängigkeit im Kit; im Vorhaben legt der Plan das Werkzeug fest und begründet neue
- XIV ✅ Kosten des neuen Schritts werden gemessen
- XV ✅ Komplexitätsgrenzen eingehalten

## Offene Punkte für die Freigabe

- Erster Einsatz und Messung im nächsten neuen Vorhaben.

## Review

## Freigabe

Freigegeben durch den Inhaber am: JJJJ-MM-TT

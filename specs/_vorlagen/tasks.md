# NN – Titel: Tasks

> Stand: JJJJ-MM-TT
> Bezug: `spec.md`, `plan.md` (Status: Freigegeben)
> SDD-Stufen: 4 Tasks · 5 Analyze · 6 Implement

## Tasks

| ID   | Task | AK   | Test | Abhängig von | PR    | Plan-Abschnitt | Dateien | Soll | Ist | Status |
| ---- | ---- | ---- | ---- | ------------ | ----- | -------------- | ------- | ---- | --- | ------ |
| T-01 |      | AK-1 |      | –            | PR-01 |                |         |      |     | ⬜     |

Status: ⬜ offen · 🔄 in Arbeit · ✅ erledigt (gesetzt beim Abschluss der PR-Gruppe)

Soll und Ist in Stunden. Soll schätzt Claude beim Anlegen (konservativ, inkl. Abstimmung); Ist ist die Summe aus `zeiten.md`, auf Viertelstunden gerundet (mindestens 0,25 h).

Spalten für die schlanke Steuerung (`sdd-ablauf.md`, Stufe 6):

- **PR:** Tasks mit derselben Kennung bilden zusammen einen überprüfbaren PR (1–5 Tasks, Artikel III). Abhängigkeiten zeigen nur auf Tasks im selben oder in einem früheren PR.
- **Plan-Abschnitt:** die Überschrift aus `plan.md` (ohne `#`), in der die Task beschrieben ist. Daraus entsteht das Kontextpaket der Sitzung.
- **Dateien:** Dateien, die die Task anlegt oder ändert (Code und eigene Tests), durch Leerzeichen getrennt. Abnahmetests stehen nicht hier, sondern unter „Abnahmetests“.

Regeln für die Umsetzung (Stufe 6):

1. Je PR-Gruppe zuerst die Abnahmetests (Agent `test-autor`, Auftrag `abnahmetests PR-xx`), zunächst rot; Freigabe durch den Inhaber (Gate ⛔)
2. Je Task gegen die Abnahmetests ihrer AKs entwickeln (TDD), minimaler Code (Artikel XV); Abnahmetests nicht ändern
3. Aufräumen, Lint, Typecheck, alle Tests grün, Commit auf dem Branch der PR-Gruppe
4. Nach der letzten Task der PR-Gruppe: Abnahmetests grün, Review, Status und Ist aktualisieren, PR mit Constitution-Checkliste

## Abnahmetests

Geschrieben vom Agent `test-autor` je PR-Gruppe vor der Umsetzung, nur aus Spec und Plan (`sdd-ablauf.md`, „Abnahmetests zuerst“). Werkzeug, Ort und Befehl legt `plan.md`, Abschnitt „Abnahmetests“, fest.

### Freigabe je PR-Gruppe

| PR    | Dateien | Befehl | Status | Freigabe |
| ----- | ------- | ------ | ------ | -------- |
| PR-01 |         |        | ⬜     | –        |

Status: ⬜ offen · 📝 geschrieben, zur Freigabe · ✅ freigegeben. **Freigabe:** Datum und Commit der freigegebenen Tests (z. B. `2026-12-01, a1b2c3d`). Ab diesem Commit ändert der Umsetzer die Dateien nicht mehr; `tools/sdd-dirigent` prüft das nach jeder Task.

### Zuordnung AK → Test

| AK   | PR    | Test (Datei › Name) | Art (API / Browser / Unit / manuell) |
| ---- | ----- | ------------------- | ------------------------------------ |
| AK-1 | PR-01 |                     |                                      |

Manuell nur mit Grund (z. B. zweites Gerät) und Prüfschritt für den Inhaber.

### Änderungen an Abnahmetests

| Datum | Test | AK  | Begründung | Freigegeben durch den Inhaber am |
| ----- | ---- | --- | ---------- | -------------------------------- |

Ein freigegebener Abnahmetest wird nur geändert, wenn er nachweislich ein AK falsch prüft (Artikel II „Tests nicht abschwächen“). Danach steht in „Freigabe“ der neue Commit.

## Analyse (Stufe 5)

| Prüfung                                                      | Ergebnis |
| ------------------------------------------------------------ | -------- |
| Jedes AK hat mindestens eine Task                            |          |
| Jedes AK hat einen Test                                      |          |
| Jede Task verweist auf ein AK (kein Code ohne Auftrag)       |          |
| Kein Widerspruch zu Spec, Plan oder Constitution             |          |
| Reihenfolge und Abhängigkeiten schlüssig                     |          |
| PR-Gruppen, Plan-Abschnitte und Dateien vollständig          |          |
| Jede PR-Gruppe hat eine Zeile unter „Abnahmetests“           |          |
| Jedes AK „(Oberfläche)“ bekommt einen Browser-Test           |          |
| Werkzeug, Ort und Befehl der Abnahmetests im Plan festgelegt |          |
| Schnittstellen im Plan genau genug, um ohne Code zu testen   |          |
| „manuell“ nur mit Grund                                      |          |

Gefundene Lücken und ihre Behebung:

-

---
description: 'SDD Stufe 4 – freigegebenen Plan in kleine Tasks zerlegen'
argument-hint: '<NN-name>'
---

SDD-Stufe 4 **Tasks** gemäß `docs/prozess/sdd-ablauf.md` (verbindlich über `CONSTITUTION.md`).

Vorhaben: $ARGUMENTS

1. Prüfe, dass `specs/<NN-name>/plan.md` freigegeben ist. Wenn nicht: abbrechen.
2. Lege `specs/<NN-name>/tasks.md` aus `specs/_vorlagen/tasks.md` an.
3. Zerlege jeden Plan-Schritt in Tasks, die in höchstens wenigen Stunden erledigt und einzeln prüfbar sind.
4. Jede Task bekommt: AK-Bezug, Test, Abhängigkeiten, PR-Gruppe, Plan-Abschnitt (exakte Überschrift aus `plan.md`), Dateien und ein Soll in Stunden. Eine Task ohne AK gibt es nicht.
5. Gruppiere die Tasks zu PRs (Spalte „PR“, 1–5 Tasks je PR, Kennung `PR-01`, `PR-02` …), so dass jeder PR ein überprüfbares Ergebnis ist (Artikel III). Abhängigkeiten zeigen nur auf Tasks im selben oder in einem früheren PR.
6. Lege im Abschnitt „Abnahmetests“ je PR-Gruppe eine Zeile an (Befehl aus `plan.md`, Abschnitt „Abnahmetests“; Status ⬜) und in der Zuordnung je AK eine Zeile mit PR-Gruppe und Art (Browser für jedes AK „(Oberfläche)“). Die Tests selbst schreibt später der Agent `test-autor`.
7. Danach direkt `/sdd-analyze` ausführen.

Zeit: Trage die Zeit dieser Stufe in `specs/<NN-name>/zeiten.md` ein (Systemuhr, Wartezeit auf den Inhaber in eigenen Zeilen, Spalte „Art“).

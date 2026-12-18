---
description: 'SDD Stufe 4 – freigegebenen Plan in kleine Tasks zerlegen'
argument-hint: '<NN-name>'
---

SDD-Stufe 4 **Tasks** gemäß `docs/prozess/sdd-ablauf.md` (verbindlich über `CONSTITUTION.md`).

Vorhaben: $ARGUMENTS

1. Prüfe, dass `specs/<NN-name>/plan.md` freigegeben ist. Wenn nicht: abbrechen.
2. Lege `specs/<NN-name>/tasks.md` aus `specs/_vorlagen/tasks.md` an.
3. Zerlege jeden Plan-Schritt in Tasks, die einzeln prüfbar sind, und fasse sie zu PR-Gruppen von 1–5 Tasks zusammen.
4. Jede Task bekommt: AK-Bezug, Test, Abhängigkeiten, PR-Gruppe, Plan-Abschnitt und Dateien. Eine Task ohne AK gibt es nicht.
5. Plane je PR-Gruppe die AK-Zuordnung unter „Abnahmetests“ und wähle für den Testentwurf ein anderes starkes Modell als für Umsetzung und Ausweichmodell. Jede Task bekommt ein Modell, ein Ausweichmodell und einen Satz Begründung nach `sdd-ablauf.md` („Modellwahl“) und der Modellzuordnung des Inhabers. Eine Task für ein lokales Modell braucht ein vollständiges Kontextpaket (Dateien, Schnittstellen, Test), das in dessen Kontext passt. Lass die Zuordnung vom Inhaber bestätigen.
6. Danach direkt `/sdd-analyze` ausführen.

Zeit: Trage die Arbeitszeit dieser Stufe mit Modell in `specs/<NN-name>/zeiten.md` ein (Systemuhr; Warten auf den Inhaber zählt nicht).

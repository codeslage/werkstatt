---
description: 'SDD Stufe 5 – Konsistenz von Spec, Plan, Tasks und Constitution prüfen'
argument-hint: '<NN-name>'
---

SDD-Stufe 5 **Analyze** gemäß `docs/prozess/sdd-ablauf.md` (verbindlich über `CONSTITUTION.md`).

Vorhaben: $ARGUMENTS

Lies `CONSTITUTION.md` sowie `spec.md`, `plan.md` und `tasks.md` in `specs/<NN-name>/` und prüfe:

- Jedes AK hat mindestens eine Task und einen Test.
- Jede Task verweist auf ein AK (kein Code ohne Auftrag, Artikel XV).
- Plan und Tasks widersprechen weder der Spec noch der Constitution.
- Abhängigkeiten und Reihenfolge sind schlüssig, nichts ist doppelt.
- **Abnahmetests** (`sdd-ablauf.md`, „Abnahmetests zuerst“): Jede PR-Gruppe hat eine Zeile, jedes AK steht in der Zuordnung, jedes AK „(Oberfläche)“ bekommt einen Browser-Test, „manuell“ nur mit Grund. Werkzeug, Ort und Befehl stehen im Plan, eine neue Abhängigkeit ist begründet. Die Schnittstellen im Plan sind genau genug, dass der Agent `test-autor` ohne Code dagegen testen kann (sonst zurück zu Stufe 3).

Trage das Ergebnis in den Abschnitt „Analyse“ von `tasks.md` ein. Behebe Lücken (bei Spec- oder Plan-Änderungen: zurück zur Stufe und deren Gate). Melde dem Inhaber das Ergebnis.

Zeit: Trage die Zeit dieser Stufe in `specs/<NN-name>/zeiten.md` ein (Systemuhr, Wartezeit auf den Inhaber in eigenen Zeilen, Spalte „Art“).

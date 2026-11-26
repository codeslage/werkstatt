---
description: 'SDD Stufe 3 – technischen Plan zu einer freigegebenen Spec erstellen'
argument-hint: '<NN-name>'
---

SDD-Stufe 3 **Plan** gemäß `docs/prozess/sdd-ablauf.md` (verbindlich über `CONSTITUTION.md`).

Vorhaben: $ARGUMENTS

1. Prüfe, dass `specs/<NN-name>/spec.md` den Status `Freigegeben` oder `Geklärt` mit Freigabe hat. Wenn nicht: abbrechen und darauf hinweisen.
2. Lege `specs/<NN-name>/plan.md` aus `specs/_vorlagen/plan.md` an.
3. Beschreibe das **Wie**: Ansatz, Bausteine, Abhängigkeitsrichtungen, Datenmodell, Schnittstellen, Schritte (je ein PR), Teststrategie je AK. Schnittstellen so genau, dass sich ohne Code dagegen testen lässt (Endpunkte, Felder, Fehlerfälle, sichtbare Bezeichnungen der Bedienelemente).
4. Lege im Abschnitt „Abnahmetests“ fest: Werkzeug für API- und Browser-Tests, Ort der Testdateien, eigener Befehl und CI-Job (`sdd-ablauf.md`, „Abnahmetests zuerst“). Nutze vorhandene Werkzeuge; eine neue Abhängigkeit wird begründet.
5. Wähle die einfachste Lösung, die alle AKs erfüllt (Artikel XI, XV). Begründe jede neue Abhängigkeit.
6. Lege für jede Architekturentscheidung ein ADR in `docs/adr/` an.
7. Fülle den Constitution-Check aus. Ende mit der Bitte um Freigabe (Gate ⛔).

Zeit: Trage die Zeit dieser Stufe in `specs/<NN-name>/zeiten.md` ein (Systemuhr, Wartezeit auf den Inhaber in eigenen Zeilen, Spalte „Art“).

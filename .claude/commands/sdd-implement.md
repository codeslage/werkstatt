---
description: 'SDD Stufe 6 – Abnahmetests einer PR-Gruppe schreiben lassen, genau eine Task umsetzen oder eine PR-Gruppe abschließen'
argument-hint: '<NN-name> abnahmetests PR-xx | <NN-name> T-xx | <NN-name> review PR-xx'
---

SDD-Stufe 6 **Implement** gemäß `docs/prozess/sdd-ablauf.md` (verbindlich über `CONSTITUTION.md`), Regeln „Schlanke Steuerung in Stufe 6“ und „Abnahmetests zuerst“.

Auftrag: $ARGUMENTS

Eine Sitzung erledigt **genau einen** Auftrag und hört dann auf. Liegt ein Kontextpaket vor (`.sdd-dirigent/kontext-<ID>.md`, von `tools/sdd-dirigent` erzeugt), lies zuerst nur dieses und danach gezielt, was fehlt.

Prüfe vorab, dass die Analyse in `tasks.md` keine offenen Lücken hat. Wenn doch: abbrechen.

Hat `tasks.md` den Abschnitt „Abnahmetests“, gilt die Reihenfolge je PR-Gruppe: `abnahmetests PR-xx` → Freigabe durch den Inhaber (Gate ⛔) → `T-xx` je Task → `review PR-xx`. Ältere Vorhaben ohne diesen Abschnitt beginnen direkt mit `T-xx`.

**Auftrag `abnahmetests PR-xx` (Abnahmetests vor der Umsetzung):**

1. Arbeite auf dem Branch der PR-Gruppe (`feature/<NN-name>-pr-xx`). Steuert `tools/sdd-dirigent`, ist er schon ausgecheckt; sonst lege ihn von `main` an bzw. checke ihn aus.
2. Starte den Agent `test-autor` und nenne ihm **nur** das Vorhaben, die PR-Gruppe und ggf. das Kontextpaket. Lies selbst keinen Anwendungscode und gib ihm keine Hinweise auf die spätere Umsetzung.
3. Prüfe seine Ausgabe: Jedes AK der PR-Gruppe hat einen Test, jedes AK, das die Oberfläche betrifft, einen Browser-Test, alle Tests sind aus dem richtigen Grund rot (fehlendes Verhalten, kein Syntax- oder Konfigurationsfehler). Fehlt etwas, starte den Agent erneut mit der Lücke.
4. Trage in `tasks.md`, Abschnitt „Abnahmetests“, die Zeile der PR-Gruppe (Dateien, Befehl, Status 📝) und die Zuordnung AK → Test ein.
5. Ein Commit `PR-xx: Abnahmetests (rot)` mit den Testdateien und `tasks.md`.
6. Bitte den Inhaber um Freigabe (Gate ⛔): Zuordnung zeigen, je Test in einem Satz, was er prüft. Danach aufhören. Nach der Freigabe setzt die nächste Sitzung (oder der Inhaber) den Status auf ✅ und trägt in „Freigabe“ Datum und Commit der freigegebenen Tests ein, Commit `PR-xx: Abnahmetests freigegeben`.

**Auftrag `T-xx` (eine Task):**

1. Arbeite auf dem Branch der PR-Gruppe (`feature/<NN-name>-pr-xx`). Steuert `tools/sdd-dirigent`, ist er schon ausgecheckt; sonst lege ihn von `main` an bzw. checke ihn aus.
2. Gibt es den Abschnitt „Abnahmetests“: Die Abnahmetests der PR-Gruppe müssen freigegeben sein (✅), sonst abbrechen. Entwickle gegen die Abnahmetests der AKs dieser Task (TDD), bis sie grün sind. Eigene Unit-Tests sind zusätzlich erlaubt. Die Abnahmetests änderst du **nicht** (Artikel II „Tests nicht abschwächen“). Hältst du einen für falsch: anhalten und dem Inhaber mit AK-Bezug melden. Geändert wird erst nach seiner Freigabe, mit einer Zeile unter „Änderungen an Abnahmetests“ und neuem Commit in „Freigabe“.
3. Ohne Abschnitt „Abnahmetests“ (ältere Vorhaben): Schreibe zuerst den Test, der fehlschlägt, dann den minimalen Code, bis er grün ist.
4. Halte Artikel XV ein: kein toter Code, klare Modulgrenzen, Überflüssiges im selben PR entfernen.
5. Lint, Typecheck und alle Tests laufen lokal grün; Abnahmetests anderer, noch offener Tasks dürfen rot sein.
6. Ein Commit `T-xx: <kurz>`. Noch kein PR und kein Review – beides folgt je PR-Gruppe.
7. Zeit: Steuert `tools/sdd-dirigent`, trägt das Werkzeug sie ein. Sonst: Zeile in `zeiten.md` (Systemuhr, Wartezeit auf den Inhaber in eigenen Zeilen, Spalte „Art“).

**Auftrag `review PR-xx` (PR-Gruppe abschließen):**

1. Gibt es den Abschnitt „Abnahmetests“: Der Befehl der PR-Gruppe läuft grün, sonst abbrechen und melden.
2. Starte den Agent `code-reviewer` und nenne ihm **nur** den Branch und das Vorhaben. Lege seine Ausgabe unverändert unter `specs/<NN-name>/reviews/PR-xx.md` ab (weitere Durchläufe: `PR-xx-2.md` …).
3. Behebe 🔴-Befunde (und 🟡, wenn sie mit wenigen Zeilen zu beheben sind) und lass das Review danach erneut laufen, bis kein 🔴 offen ist.
4. Setze den Status der Tasks dieser PR-Gruppe in `tasks.md` auf ✅ und trage das gerundete Ist aus `zeiten.md` ein.
5. Erstelle den PR mit ausgefüllter Constitution-Checkliste. Keine zerstörerischen Aktionen ohne Freigabe (Artikel V).
6. Der Merge nach `main` (dev) erfolgt automatisch nach `docs/prozess/release.md`.

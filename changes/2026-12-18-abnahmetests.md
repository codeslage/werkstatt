# Change: Abnahmetests vor der Umsetzung und zweite Meinung

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-18
> Bezug: Constitution 1.2.0, `docs/prozess/sdd-ablauf.md`, `docs/prozess/code-review.md` · Notfall: nein

## Ziel

Bei V sollen Tests die vereinbarte Wirkung unabhängig von der späteren Lösung prüfen. Bei einer zweiten Meinung soll der Inhaber erkennen, welche Einwände die Entscheidung verändert haben.

## Änderung

Agent, Befehle und Vorlagen trennen Testentwurf und Umsetzung je PR-Gruppe. Prüfpunkt 3 schützt den Teststand. Die Vorlage für den Modellabgleich hält beide Ausgangspositionen und jede Änderung fest. Das Manifest verteilt Agent und Vorlage mit den Regeln.

## Risiko & Rückweg

Fehlende Schnittstellen fallen vor der Umsetzung auf. Die Gruppe meldet Lücken an die Planung zurück. Bei Problemen den Prozess per Revert zurücknehmen und vorhandene Tests erhalten.

## Nachweis

Manueller Abgleich der Schritte von Plan bis Verify. Gegenprobe im temporären Git-Repo mit unveränderter und danach geleerter Testdatei bestanden. Spec-Check und 634 Tests grün.

## Modell und Arbeitszeit

GPT-6.3 Astra (Ausweichmodell Opus), Entwurf und Prüfung 14:00–14:02 Uhr, 2 Minuten.

## Constitution-Kurzcheck

- II ✅ Abnahmetests vor dem Code, Änderungen nur mit AK-Bezug durch den Testautor.
- XII ✅ Prozess, Befehle und Vorlagen im selben PR.

## Review fe13d6c · ✅ mergebar

- 🟡 Opus 5.5 · `.claude/agents/test-autor.md:4` · `model: opus` legt das Testmodell fest. Ist Opus für Umsetzung oder als Ausweichmodell vorgesehen, verletzt das die Modelltrennung. → Modell beim Aufruf nach `tasks.md` wählen.
  Umsetzung: Feste Vorgabe entfernt. Vor dem Aufruf alle Tasks der Gruppe auf Überschneidungen prüfen und das Testmodell explizit auswählen.
- 🔵 Opus 5.5 · `specs/_vorlagen/tasks.md:31` · Die Überschrift für Stufe 6 endet als einzige mit einem Doppelpunkt. → Doppelpunkt entfernen.
  Umsetzung: Entfernt.

Checkliste 1–12: Qwen 4 ✅ ohne Befunde · Opus 5.5 ✅ außer 3 (🟡 behoben), 4 und 6 (–).

## Freigabe

Inhaber am 2026-12-18 im Chat.

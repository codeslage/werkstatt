# Change: Fünf SDD-Stufen und präziseres Review

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-18
> Bezug: Constitution v1.2.1, `docs/prozess/sdd-ablauf.md`, `docs/prozess/code-review.md`

## Ziel

Weniger Übergaben bei gleicher Prüfung. Sol soll belegte Blocker rot einstufen und für neue Tests den Weg bis zur Ausführung in der CI nachweisen.

## Änderung

Specify klärt offene Fragen vor der Freigabe. Plan enthält Tasks, Modellwahl und Konsistenzprüfung vor der gemeinsamen Freigabe. Implement, Verify und Retro folgen als Stufen 3 bis 5. Vorlagen, Befehle und CWK-Manifest folgen derselben Reihenfolge. In der Constitution ändert sich nur die Stufenzahl im Verweis. Die Artikel und damit die Prüfungen laufender Vorhaben bleiben gleich.

## Risiko & Rückweg

Alte Protokolle behalten ihre Nummern. Bei laufenden Vorhaben zählt der Inhalt der erledigten Schritte. Fehlende Klärung oder Analyse im jeweiligen neuen Befehl nachholen. Bei Problemen den Commit zurücknehmen und das Kit erneut synchronisieren.

## Nachweis

- Der Test für das Manifest prüft alle fünf Befehle und Stufennummern. Die CI führt ihn über `cwk-code.yml` und `pnpm test` im Projekt `unit` aus.
- Sol prüfte vier historische Diffs statisch. Keine Meldung bei #96, #98 und #129. Bei #130 bestätigte Bash den verschluckten Fehlerstatus im lokalen Runbook. Frühere Reviews waren teilweise sichtbar.

## Modell und Arbeitszeit

Astra für die Umsetzung, Opus als Ausweichmodell, Sol für die historischen Reviews. Arbeitszeit am 18.12.2026 von 21:51 bis 21:55 Uhr einschließlich der parallelen Prüfung.

## Constitution-Kurzcheck

- ✅ I und III. Freigaben bleiben erhalten, jede Task hat weiterhin einen eigenen Kontext.
- ✅ XVI. Das Review verlangt konkrete Fehlerfälle und prüft die Testauswahl der CI.

## Review

### Review `29ae21c` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `.claude/commands/sdd-specify.md:11` · Bei einer bestehenden Spec mit offenen Fragen verweist der Change auf `/sdd-specify`. Der Befehl beginnt mit dem Anlegen von `spec.md` und `zeiten.md` aus Vorlagen. Beim Nachholen der Klärung können dadurch bestehende Entscheidungen und Zeitnachweise überschrieben werden. → Vorhandene Dateien einlesen und fortschreiben.
  Umsetzung: Specify erhält Entscheidungen und hängt neue Zeiten an.
- 🔴 GPT-6.2 Sol · `.claude/commands/sdd-plan.md:11,19` · Fehlt bei einem laufenden Vorhaben nur die Analyse, weist `/sdd-plan` trotzdem an, `plan.md` und `tasks.md` aus Vorlagen anzulegen. Damit können bestehende Task-Zuordnungen und Erledigt-Status beim Nachholen verloren gehen. → Bestehende Pläne und Tasks übernehmen, fehlende Angaben ergänzen und die Analyse darauf ausführen.
  Umsetzung: Plan übernimmt bestehende Dateien und springt bei fehlender Analyse direkt zur Konsistenzprüfung.

Checkliste 1–12: 1 ✅ · 2 🔴 · 3 ✅ · 4–8 — · 9 ✅ · 10–11 — · 12 🔴

## Freigabe

Fünf Stufen und Zusammenlegung laut Entscheidung vom 18.12.2026. Der Inhaber hat am 18.12.2026 im Chat den Merge nach Sol-Review und grüner CI beauftragt.

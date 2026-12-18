# Change: Fünf SDD-Stufen und präziseres Review

> Klasse: **K** · Status: **Entwurf** · Stand: 2026-12-18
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

Ausstehend.

## Freigabe

Fünf Stufen und Zusammenlegung laut Entscheidung vom 18.12.2026. Die konkrete Fassung steht zur Prüfung.

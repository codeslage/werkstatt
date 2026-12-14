## Review: feature/docs-portal-5c (dazu platform#19) · Vorhaben 05-projekt-plattform · Tasks T-26, T-28, T-29 (Nachtrag PR-5c, Nachreview)

Ergebnis: ✅ mergebar

Die vier Befunde aus `reviews/PR-5c.md` sind behoben: 1 (🔴), 2 (🟡) und 3 (⚪) vollständig. Befund 4 (⚪) wurde angegangen, die Korrektur in `zeiten.md` hat aber einen neuen Fehler erzeugt (Befund 5).

### Befunde
| # | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
|---|---|---|---|---|---|
| 1 | 🔴 → erledigt | `docs/protokolle/2026-12-13-05-t-24-t-29-docs-portal.md:43` (Punkt 15), platform-Lauf 49366703883 | Die Workflow-Probe wurde nachgeholt. Den Lauf habe ich selbst geprüft: `workflow_dispatch` auf `probe/kanarie`, Ergebnis rot. „Upload-Token prüfen“ ist grün, „Probe-Seite mit erfundenem Kanarienbegriff“ grün, „Einsammeln und Öffentlich-Scan“ rot. Das Log enthält „Fund im gesammelten Inhalt, nichts wird veröffentlicht“, „Build“ und „Upload nach Cloudflare Pages“ sind übersprungen. Die Workflow-Datei des Probe-Commits weicht von `main` vor platform#19 nur in zwei Punkten ab: der zusätzliche Probe-Schritt und der für diesen Lauf ersetzte Wert `PUBLIC_BLOCKLIST`. Scan-Schritt, Reihenfolge und Zielordner sind sonst gleich. Der Branch `probe/kanarie` ist gelöscht, die Probe-Seite liefert auf `docs.codeslage.de` HTTP 404, und die Sitemap enthält keinen Treffer. Das Protokoll gibt das richtig wieder. Der Kanarienbegriff steht nicht im Diff von werkstatt. | – | II |
| 2 | 🟡 → erledigt | `docs/secrets.md:3`, `:20`, `:51` | Der Stand ist auf 2026-12-14 gesetzt. Die Tabelle nennt „User API Token des Inhabers (nicht Account API Token)“. Im Abgleich steht, dass „keine User API Tokens“ der Stand vom 2026-11-18 ist und es heute genau einen gibt. Das passt zum Runbook `token-erneuerung.md`. | – | XII, VII |
| 3 | ⚪ → erledigt | platform#19, `.github/workflows/portal.yml` | Ist `result` leer, schreibt der Schritt `::error::tokens/verify an beiden Prüfpunkten fehlgeschlagen (Konto-ID oder Upload-Token prüfen)` ins Log, ohne Wert. Danach endet `jq -e` wie bisher mit einem Fehlercode, der Schritt bleibt rot. Gemergt am 2026-12-14 19:00 UTC, CI grün (ci-ok). Der grüne Pfad ist unverändert. | – | XVI |
| 5 | 🟡 | `specs/05-projekt-plattform/zeiten.md:115–116`, `:131` | Die Korrektur für den alten Befund 4 hat die Wartezeit-Zeile `19:53–19:54` („Bestätigung der Fehler-Mail“) **überschrieben**, statt eine neue Zeile anzuhängen. Die neue Zeile `19:54–20:00` (0:06) steht jetzt **vor** der alten Zeile `19:54–19:55` (0:01), und beide überlappen sich. Das verstößt gegen die Methode im Kopf der Datei („die Zeilen überlappen sich nicht“, „eigene Zeilen“ für Wartezeit). Die Summenzeile passt nicht mehr zur Tabelle: Arbeit 0:54 zählt die Minute 19:54–19:55 doppelt. Die Wartezeit-Zeilen ergeben nur noch 22:17, eingetragen sind 22:18. | Die Retro rechnet für PR-5 mit 0:54 Arbeit. Richtig sind 0:53 (0:48 + 19:55–20:00). Eine Neuberechnung der Wartezeit aus den Zeilen ergibt 22:17 statt 22:18, Summe und Tabelle widersprechen sich also. Abhilfe: Die Wartezeit-Zeile 19:53–19:54 wiederherstellen und die neue Zeile als `19:55–<Ende>` hinter die Zeile 19:54–19:55 setzen. Die Bemerkung „Nachreview, PR“ gehört in diese neue Zeile. Ihr Ende liegt nach dem Nachreview, das um 20:00 noch nicht abgeschlossen war (Systemuhr bei Beginn dieses Nachreviews: 20:00:57). Danach die Summen neu rechnen. | XIV |

### Checkliste
| # | Prüfpunkt | ✅/❌/– | Anmerkung |
|---|---|---|---|
| 1 | Auftrag | ✅ | Alle Änderungen gehören zu T-26, T-28 und T-29 oder zur Umsetzung des Reviews. Der Nachweis für T-28 („Probe mit Kanarienbegriff bricht vor dem Upload ab“) liegt jetzt vor. |
| 2 | Korrektheit | ❌ | platform#19 ist korrekt (siehe Befund 3). Die Summen in `zeiten.md` stimmen nicht mehr mit den Zeilen überein (Befund 5). |
| 3 | Tests | ✅ | Die Workflow-Probe für AK-15 ist am Lauf 49366703883 belegt (Befund 1). T-29 (10/10) und AK-23 sind gegenüber dem ersten Review unverändert. Abgeschwächt wurde kein Test. |
| 4 | Eingaben | – | keine neuen Eingaben |
| 5 | Sicherheit | ✅ | Im Diff stehen keine Secret-Werte. Die Probe hat `PUBLIC_BLOCKLIST` nur im Wegwerf-Branch für einen Lauf ersetzt, das Secret selbst blieb unberührt. Die Branches `probe/kanarie` und `diag/token` sind in `platform` gelöscht (Liste der Branches geprüft). Den Inhalt der Sperrliste habe ich nicht gelesen. |
| 6 | Datenschutz | – | keine personenbezogenen Daten |
| 7 | Mensch im Loop | ✅ | Die Veröffentlichung hängt am Öffentlich-Scan. Die Probe zeigt, dass ein Fund Build und Upload verhindert. |
| 8 | Zerstörerisches | – | keines. Gelöscht wurde nur der eigene Wegwerf-Branch. |
| 9 | Code-Qualität | ✅ | platform#19 besteht aus drei Zeilen, lesbar, kein toter Code |
| 10 | Abhängigkeiten | – | keine neuen |
| 11 | Fehler | ✅ | Scheitert die Token-Prüfung, steht der Grund jetzt im Log (platform#19). |
| 12 | Doku | ✅ | `secrets.md`, Runbook, Protokoll (Punkte 15 und 19), Tasks und CHANGELOG sind angepasst. cspell meldet 0 Funde, Prettier ist sauber (geänderte Dateien). |

### Zusammenfassung für den Inhaber
Der fehlende Nachweis aus dem ersten Review ist nachgeholt. Ein echter Lauf mit einem erfundenen verbotenen Testbegriff hat die Veröffentlichung gestoppt, bevor etwas gebaut oder hochgeladen wurde. Ich habe den Lauf selbst nachgesehen, und die Testseite ist im Portal nicht zu finden. Im Register der Tokens steht jetzt, dass der Portal-Token ein Benutzer-Token ist, damit er bei der Erneuerung im Mai nicht versehentlich widerrufen wird. Offen ist eine Kleinigkeit in der Zeiterfassung: Eine Wartezeit-Zeile wurde überschrieben, und eine Minute zählt doppelt. Das sollte vor dem Merge noch korrigiert werden, ein Risiko für das Portal ist es nicht. Zum Ausprobieren: docs.codeslage.de öffnen und prüfen, dass werkstatt-Seiten da sind und kein internes Repo auftaucht.

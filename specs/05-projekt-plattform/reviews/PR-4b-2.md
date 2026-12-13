## Review: feature/phase-1-5-t-22-t-23-nachtrag (gegen origin/main, Commit e6401fc) · Vorhaben 05-projekt-plattform · Tasks T-22, T-23 (Nachtrag zu PR-4b)

Ergebnis: ✅ mergebar (keine offenen 🔴)

### Befunde

| #   | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
| --- | ---- | ----------- | ------ | ---------- | ------- |
| 1   | 🟡   | specs/05-projekt-plattform/spec.md:79 (AK-22, Spalte Test) gegen plan.md:249 | Plan v4.8 ersetzt den Nachweis für AK-22 durch den echten Fund in `quiz`. Die Spec verlangt aber weiter „manuell (provozierter Fund), protokolliert“. Die Spec ist nicht angepasst, und ihr Kopf (Stand 2026-11-20) nennt die Entscheidung des Inhabers vom 2026-12-07 nicht. Nach der Rangfolge (Spec > Plan) gilt die Spec. Damit verschiebt sich der Widerspruch aus Review PR-4b 🟡 1, der zwischen Plan und Tasks lag, jetzt auf Spec und Plan. | In Stufe 7 (Verify) wird AK-22 gegen die Testspalte der Spec geprüft. Dort findet sich kein provozierter Fund, nur ein echter. Wer nur die Spec liest, hält AK-22 für nicht nachgewiesen oder den Plan für eigenmächtig. Abhilfe: Testspalte von AK-22 und den Stand im Kopf von `spec.md` mit Verweis auf die Entscheidung vom 2026-12-07 anpassen, zum Beispiel „+ manuell (provozierter oder echter Fund → Mail)“. | II, IV, XII |
| 2   | 🟡   | specs/05-projekt-plattform/tasks.md:61-62 (Ist T-22 = 0,35, T-23 = 0,15) gegen zeiten.md:13 | Laut Methode in `zeiten.md` wird das Ist je Task auf Viertelstunden gerundet, mindestens 0,25 h. 0,35 und 0,15 liegen nicht auf diesem Raster, und 0,15 liegt unter dem Minimum. Alle anderen Tasks des Vorhabens halten das Raster ein. Aus den Zeilen von `zeiten.md` lässt sich die Aufteilung auch nicht ableiten: PR-4 hat insgesamt 0:52 (≈ 0,87 h), T-21 bis T-23 ergeben zusammen 0,75 h, und die Zeilen sind nicht nach Tasks getrennt. | In der Retro wird der Soll/Ist-Vergleich je Task mit Werten außerhalb des Rasters gerechnet, die sich aus dem Zeitprotokoll nicht nachvollziehen lassen. Abhilfe: Werte nach der Methode runden (zum Beispiel 0,5 und 0,25) oder die Aufteilung in `zeiten.md` begründen. | XIV |
| 3   | ⚪   | specs/05-projekt-plattform/zeiten.md:98 | Der Start 13:33 ist „aus dem Lauf abgelesen“, nicht per `date`, wie es die Methode (Z. 11) verlangt. Die Abweichung ist in der Bemerkung offen genannt. Das ist nur ein Hinweis zur Einheitlichkeit. | Die Zeile ist nicht nach derselben Regel gemessen wie die übrigen Zeilen. | XIV |

### Checkliste

| #   | Prüfpunkt       | ✅/❌/– | Anmerkung |
| --- | --------------- | ------- | --------- |
| 1   | Auftrag         | ✅      | Alle Änderungen gehören zum Abschluss von T-22 und T-23 und zum offenen 🟡 1 aus `reviews/PR-4b.md`. Es gibt nichts darüber hinaus. Was noch fehlt, ist die Anpassung der Spec (Befund 1). |
| 2   | Korrektheit     | ✅      | Die Aussagen im Protokoll sind schlüssig. Mails gibt es zu den Läufen von 12:46 und 12:49 aus Punkt 7 und 8, und der grüne Lauf von `history.yml` steht mit Run-ID in Punkt 10. Die Aussage in Punkt 11, die Unit-Tests von `public-scan` belegen die Sperrliste, habe ich nachgeprüft. `public-scan.test.ts` prüft die Regel `codeslage-blocklist`, und `cli.ts` baut die Konfiguration unabhängig vom Modus (`dir`/`git`), also gilt sie auch für den Scan der Historie. Die Summen in `zeiten.md` stimmen: PR-4 hat 0:51 Arbeit, 0:01 Wartezeit, 0:52 gesamt. |
| 3   | Tests           | ✅      | Unit: 338 von 338 grün. Den Infra-Test `platform-workflows.test.ts` (laut Protokoll 9 von 9) habe ich nicht selbst ausgeführt, weil er einen Lese-Token braucht. Nichts ist abgeschwächt. Der bewusst offene Rest, also kein live provozierter Treffer der Sperrliste im zentralen Scan, steht transparent im Protokoll (Punkt 11) und ist eine Entscheidung des Inhabers. Siehe Befund 1. |
| 4   | Eingaben        | –       | Reine Doku-Änderung. |
| 5   | Sicherheit      | ✅      | Keine Secrets, keine Begriffe aus der Sperrliste und keine Inhalte von Funden im Diff. Genannt sind nur Regel- und Workflow-Namen sowie Run-IDs. |
| 6   | Datenschutz     | ✅      | Keine personenbezogenen Daten. |
| 7   | Mensch im Loop  | –       | Keine KI-Ausgaben. |
| 8   | Zerstörerisches | –       | Nichts Löschendes. |
| 9   | Code-Qualität   | –       | Kein Code geändert. lint ist grün. |
| 10  | Abhängigkeiten  | –       | Keine neuen Pakete. |
| 11  | Fehler          | ✅      | Der Mail-Eingang zu allen drei roten Läufen (Sync, Status, Historien-Scan) ist vom Inhaber bestätigt. Damit melden sich kritische Fehler nachweislich. |
| 12  | Doku            | ❌      | Protokoll, `tasks.md`, `plan.md` (v4.8), `zeiten.md` und CHANGELOG sind angepasst. format, spellcheck und spec-check sind grün. Die Spec ist zu AK-22 nicht angepasst (Befund 1). |

### Zusammenfassung für den Inhaber

Die Änderung hält zwei Ergebnisse fest. Der monatliche Scan der Historie aller Projekt-Repos läuft inzwischen grün, nachdem quiz seinen Platzhalter freigegeben hat. Und die Fehler-Mails für die drei Abläufe kommen bei dir an. Deine Entscheidung, den Test mit dem Kanarienbegriff nicht nachzuholen, steht jetzt im Plan, in der Spec aber noch nicht. Dort steht weiter, dass ein Fund absichtlich provoziert wird. Das sollte im selben PR nachgezogen werden, damit die spätere Prüfung des Vorhabens nicht hängen bleibt. Außerdem sind die Ist-Zeiten der beiden Tasks nicht wie vereinbart auf Viertelstunden gerundet. Zum Ausprobieren gibt es nichts, weil der PR nur Doku ändert. Prüfe, ob die Formulierung zur Kanarien-Entscheidung im Protokoll (Punkt 11) deine Entscheidung richtig wiedergibt.

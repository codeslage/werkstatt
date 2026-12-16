## Review: PR #127, feature/cwk-modellagnostisch · Vorhaben 10-kit-modellagnostisch · Stufe 1 Specify (keine Tasks)

Ergebnis: ✅ mergebar (keine offenen 🔴; zwei 🟡 sollten vor dem Merge behoben werden)

Hinweis zum Prüfumfang: Das lokale `main` ist veraltet (Stand #92). Geprüft habe ich deshalb gegen `origin/main` (7eee3e3). Der Diff umfasst genau drei Dateien: `specs/10-kit-modellagnostisch/spec.md` (neu), `specs/10-kit-modellagnostisch/zeiten.md` (neu) und `project-words.txt` (+13 Wörter).

### Befunde
| # | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
|---|---|---|---|---|---|
| 1 | 🟡 | specs/10-kit-modellagnostisch/spec.md:124–130 | Vor AK-16 steht eine Leerzeile, die die AK-Tabelle unterbricht. Die Zeilen AK-16 bis AK-21 haben weder Kopf- noch Trennzeile und sind deshalb nach GFM keine Tabelle, sondern ein einziger Absatz. Prettier hat sie entsprechend nicht ausgerichtet, anders als AK-1 bis AK-15. | Auf GitHub und im Docs-Portal erscheinen die sechs Kriterien zu G1–G3 (Einstieg, Entscheidungslogik, Abos, kein stiller Wechsel) als ein Fließtext mit senkrechten Strichen. Werkzeuge, die die AK-Tabelle auswerten, sehen sie nicht als AK-Zeilen; `spec-check` merkt das nur nicht, weil es lediglich nach mindestens einer AK-Zeile sucht. Behebung: Leerzeile 124 entfernen. | XII, II |
| 2 | 🟡 | specs/10-kit-modellagnostisch/zeiten.md:9, 15 | In der Spec-Zeile stehen noch die Platzhalter `ENDE` und `DAUER`, ebenso in den Summen. Wartezeit ist mit 0:00 eingetragen, obwohl laut spec.md:28 die Vorgaben G1–G3 im Chat vom Inhaber kamen. | Wird so gemergt, hat Stufe 1 auf `main` kein Ist, und für Soll/Ist fehlt die Grundlage. Ob es Wartezeit auf den Inhaber gab, lässt sich nicht nachvollziehen. Vor dem Merge Ende und Dauer nach Systemuhr eintragen und Wartezeit in eigene Zeilen aufteilen (sdd-ablauf.md, „Zeiterfassung“). | XIV |
| 3 | ⚪ | specs/10-kit-modellagnostisch/spec.md:32, 120, 126 | G1 fordert, dass Abläufe über einen gemeinsamen Einstieg starten und nicht über das Werkzeug eines Anbieters. AK-12 verlangt, dass die Claude-Code-Befehle mit „gleichem Aufruf“ weiterlaufen. AK-17 verlangt, dass jede Wahl protokolliert wird. Ungeklärt ist, ob ein `/change` in Claude Code durch die Entscheidungslogik läuft. | Läuft er daran vorbei, gibt es für diese Aufrufe weder Wahl noch Protokoll, und AK-17 wäre nicht für „jeden Aufruf“ erfüllt. Vorschlag: im Clarify als Frage aufnehmen. | IV |
| 4 | ⚪ | specs/10-kit-modellagnostisch/spec.md:123, 129 | AK-15 verlangt je Werkzeug „Schlüssel ablegen“ und „Kostenlimit setzen“. AK-20 und G3 sehen dagegen Abos über die Kommandozeile ohne nutzungsbasierte Abrechnung vor. | Bei einem Abo-Werkzeug ohne API-Schlüssel und ohne einstellbares Limit kann das Runbook AK-15 nicht wörtlich erfüllen. Vorschlag: AK-15 auf „falls zutreffend“ bzw. auf das Abo-Limit umformulieren. | II |

### Checkliste
| # | Prüfpunkt | ✅/❌/– | Anmerkung |
|---|---|---|---|
| 1 | Auftrag | ✅ | Der Diff enthält nur Stufe 1: spec.md, zeiten.md und die nötigen Wörter für cspell. Kein Plan und kein Code. Die Spec folgt der Vorlage (Ziel, Nicht im Umfang, Stories, AKs, Constitution-Check, Risiken, offene Fragen). |
| 2 | Korrektheit | ✅ | Die Bestandsaufnahme habe ich stichprobenartig geprüft, sie stimmt: 11 Befehle in `.claude/commands/`, ein Agent `code-reviewer.md`, `cwk-code.yml` vorhanden und ohne KI-Aufruf, ADR 0019 ist noch frei (die letzte ist 0018), 26,52 €/Monat und Anthropic Pro ohne DPA stimmen mit `docs/kosten.md` und `docs/dsgvo.md` überein, die Zitate aus 01-vision und ADR 0018 stimmen. Formale Mängel siehe Befunde 1 und 2. |
| 3 | Tests | ✅ | Jedes AK hat eine Testart. Die manuellen Nachweise sind als Protokolle vorgesehen. Code-Tests sind in dieser Stufe nicht betroffen. `spec-check`, `prettier --check .` und cspell sind lokal grün. |
| 4 | Eingaben | – | Kein Code. In der Spec ist es berücksichtigt: Eine ungültige Review-Ausgabe wird abgelehnt (AK-8). |
| 5 | Sicherheit | ✅ | Keine Secrets, keine Hostnamen, keine Kontodaten, keine persönlichen Kontaktdaten. Die eigenen Versuche mit dem lokalen Modell sind nur zusammengefasst beschrieben (Frage 8 ist offen). AK-13 legt fest, dass kein Werkzeug mehr Rechte bekommt als heute Claude Code. |
| 6 | Datenschutz | ✅ | AK-10 verlangt, dass jeder Anbieter vor dem ersten Einsatz in dsgvo.md und kosten.md steht. Zu Astra 6.3 ist alles offen (Frage 11, blockierend markiert). |
| 7 | Mensch im Loop | ✅ | Gates gelten für alle Werkzeuge (AK-13), der Inhaber kann jede Wahl überstimmen (AK-18), die Wahl wird angezeigt und protokolliert (AK-17). |
| 8 | Zerstörerisches | – | Nicht betroffen. Wegfallende Kit-Dateien werden per Sync-PR entfernt (AK-6). |
| 9 | Code-Qualität | – | Kein Code. Die neuen Einträge in `project-words.txt` werden alle in der Spec verwendet. |
| 10 | Abhängigkeiten | – | Keine neuen Pakete. Werkzeuge wie Ollama oder OpenCode sind nur als Optionen für den Plan genannt. |
| 11 | Fehler | ✅ | In der Spec abgedeckt: Ausfall oder Limit ist sichtbar, es gibt keinen stillen Modellwechsel (AK-8, AK-21). |
| 12 | Doku | ✅ | Für Stufe 1 ist keine weitere Doku nötig. Die Anpassung von Prozessdoku und Grundlagen ist als AK-5 und AK-11 eingeplant. Mängel in zeiten.md siehe Befund 2. |

### Zusammenfassung für den Inhaber
Mit dieser Änderung liegt der erste Entwurf der Spec für das Vorhaben „Kit modellagnostisch“ vor. Er beschreibt, wo das Kit heute an Claude Code hängt, und legt fest, was erreicht sein muss, damit dieselben Regeln, Abläufe und die Reviewer-Rolle auch mit einem lokalen Modell und mit Astra 6.3 funktionieren, gestartet über einen gemeinsamen Einstieg mit nachvollziehbarer Modellwahl und über die vorhandenen Abos. Code wird noch nicht geändert, das Risiko ist daher gering. Zwei Dinge sollten vor dem Merge noch behoben werden: Durch eine überzählige Leerzeile erscheinen die sechs neuen Kriterien zu Einstieg und Modellwahl nicht als Tabelle, sondern als unlesbarer Absatz, und im Zeitprotokoll fehlen noch Ende und Dauer. Bitte die Spec auf GitHub ansehen und vor allem die offenen, blockierenden Fragen beantworten: 3 (Review in der CI), 4 (lokales Modell, Hardware), 5 (Kosten des Astra-Abos), 11 (was genau Astra 6.3 ist) und 13 (nach welchen Kriterien das Modell gewählt wird).

## Nachtrag (aufrufende Sitzung, 2026-12-16)

| # | Umgang |
|---|---|
| 1 | Behoben: Leerzeile vor AK-16 entfernt, AK-1 bis AK-21 bilden eine Tabelle. |
| 2 | Behoben: Ende und Dauer nach Systemuhr eingetragen. Wartezeit bleibt 0:00: Die Vorgaben G1–G3 kamen während der laufenden Arbeit, ohne dass die Sitzung auf eine Antwort gewartet hat. |
| 3 | Als offene Frage 14 aufgenommen (nicht blockierend), Klärung im Clarify. |
| 4 | AK-15 umformuliert: Anmeldung am Abo bzw. Schlüssel, Limit des Abos bzw. Kostenlimit, soweit das Werkzeug es erlaubt. |

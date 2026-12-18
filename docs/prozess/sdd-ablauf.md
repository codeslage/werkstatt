# SDD-Ablauf (Spec-Driven Development)

> Status: **Freigegeben** am 2026-11-05 · Stand: 2026-12-18 (Modellwahl je Task, Zeiterfassung nur Arbeitszeit, schlanke Steuerung in Stufe 6, Verify meldet, Retro-Vorschläge werden umgesetzt); 2026-12-05 (Verweis auf die Ausnahmen vom Auto-Merge); 2026-11-19 (Verify ohne int bis Phase S, Zeiterfassung Pflicht ab Stufe 1 mit Vorlage, parallele Tasks; Retro 04; Wartezeit in eigenen Zeilen)
> Verbindlich über `CONSTITUTION.md`, Artikel I. Änderungen nach `docs/prozess/governance.md`.

Jedes Vorhaben (Phase oder Feature) bekommt einen Ordner `specs/NN-name/`. Die Stufen bauen aufeinander auf; ein ⛔ markiert ein **Gate**, das die Freigabe des Inhabers braucht.

| #   | Stufe         | Frage                             | Ergebnis                                                                                                                           | Gate                                                             |
| --- | ------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 1   | **Specify**   | _Was_ und _warum_? (ohne Technik) | `spec.md`: Ziel, Umfang, Anforderungen, Akzeptanzkriterien, Constitution-Check, offene Fragen                                      | ⛔ Spec freigegeben                                              |
| 2   | **Clarify**   | Was ist unklar?                   | offene Fragen beantwortet oder bewusst vertagt, `spec.md` aktualisiert                                                             | keine blockierenden Fragen                                       |
| 3   | **Plan**      | _Wie_ setzen wir es um?           | `plan.md`: Technik, Schritte, Datenmodell und Schnittstellen, ADRs, Teststrategie, Constitution-Check                              | ⛔ Plan freigegeben                                              |
| 4   | **Tasks**     | Welche kleinen Aufgaben?          | `tasks.md`: nummerierte Tasks, je mit AK-Bezug, Test, Abhängigkeiten, PR-Gruppe, Modell und Ausweichmodell                         | –                                                                |
| 5   | **Analyze**   | Passt alles zusammen?             | Konsistenzbericht in `tasks.md`: jedes AK hat Task und Test, jede Task hat ein AK, kein Widerspruch zu Constitution, Spec und Plan | keine offenen Lücken                                             |
| 6   | **Implement** | Umsetzen                          | je Task eine frische Sitzung: Test zuerst, dann Code; je PR-Gruppe Review-Datei und PR                                             | CI grün, kein 🔴 → Auto-Merge nach dev (Ausnahmen: `release.md`) |
| 7   | **Verify**    | Erfüllt es die Spec?              | Release-Kandidat auf **int** (`/release`), alle AKs dort nachgewiesen, alle Reviews ohne 🔴 (bis Phase S: Regel „Verify ohne int“) | ⛔ Abnahme auf int = Freigabe für prod                           |
| 8   | **Retro**     | Was haben wir gelernt?            | `retro.md`: Soll/Ist, Modelle, Learnings, entschiedene Vorschläge, Content-Notizen                                                 | –                                                                |

Regeln:

- Vorlagen für alle Dateien liegen in `specs/_vorlagen/`.
- In Claude Code gibt es für jede Stufe einen Befehl (`/sdd-specify` … `/sdd-retro`, definiert in `.claude/commands/`).
- Ändert sich in einer späteren Stufe etwas Grundlegendes, geht es zurück zur betroffenen Stufe, und deren Gate gilt erneut.
- Grundlagen-Dokumente (`01-vision`, `02-architektur`, `03-roadmap`) liegen flach in `specs/` und durchlaufen nur die Stufen 1–2.
- Was „Code-Review“ bedeutet, regelt `docs/prozess/code-review.md`; Branches, Umgebungen und Releases regelt `docs/prozess/release.md`.
- **Verify ohne int (bis Phase S):** Solange es int und prod nicht gibt (ADR 0009), wird in Stufe 7 auf dem aktuellen `main` abgenommen. Nachweis: automatische Tests lokal und in der CI, geplante Läufe (z. B. Drift-Check, Historien-Scan) auf `main` neu gestartet, manuelle Tests protokolliert. `/release` entfällt. Das Gate lautet dann „⛔ Abnahme auf `main`“.
- **Zeiterfassung:** Jedes Vorhaben führt ab Stufe 1 eine `zeiten.md` (Vorlage `specs/_vorlagen/zeiten.md`, Constitution XIV). Jede Stufe und jede Task trägt dort Start und Ende nach der Systemuhr ein, mit dem ausführenden Modell. Gezählt wird **nur Arbeitszeit**: Wartet eine Sitzung auf den Inhaber, ist das keine Arbeitszeit und wird nicht erfasst. Laufen Tasks parallel, wird die Zeit nur einmal gezählt. Geschätzt wird nur grob je Vorhaben (Roadmap), nicht je Task.
- **Modellwahl:** Jede Task bekommt in `tasks.md` ein ausführendes **Modell**, ein **Ausweichmodell** und einen Satz Begründung. Die konkrete Zuordnung (welches Modell wofür) steht in der persönlichen Konfiguration des Inhabers, nicht im Prozess. Dabei gilt:
  - **Leiter:** Routine-Tasks mit automatischem Test beginnen beim günstigsten passenden Modell (lokal vor Abo). Sind die Tests nach zwei Versuchen rot, übernimmt das Ausweichmodell. Der Wechsel steht in `zeiten.md`.
  - **Daten bestimmen den Anbieter, die Schwierigkeit die Stärke:** Muss eine Task Secrets oder sensible Daten verarbeiten, arbeitet nur ein lokales Modell; es weicht nicht auf einen Cloud-Anbieter aus, sondern fragt den Inhaber.
  - **Kontingent:** Sind zwei Modelle gleichwertig, arbeitet das mit mehr verbleibendem Abo-Kontingent. Hat ein Abo weniger als etwa ein Viertel des Wochenlimits übrig, weicht die Task aus. Sind alle knapp, wird gefragt, nie still gewechselt.
  - **Zweite Meinung:** Bei sehr schwieriger Logik oder Risiko-PRs (Auth, Datenverlust, Migrationen, Nebenläufigkeit) dürfen zwei Modelle getrennt arbeiten und sich danach abgleichen (getrennte erste Runde, höchstens zwei Abgleiche).
  - Ein Anbieter wird nur genutzt, wenn er in `docs/dsgvo.md` steht. Das Review macht immer eine Sitzung mit frischem Kontext; Gates und Freigaben gelten für jedes Modell gleich.
- **Schlanke Steuerung in Stufe 6:** Eine Sitzung bearbeitet **genau eine Task** oder **einen PR-Abschluss** und beginnt mit einem kleinen Kontextpaket: Task-Zeile, betroffene AKs, Plan-Abschnitt, Dateien. Spec, Plan, ADRs und `tasks.md` sind das Gedächtnis zwischen den Sitzungen, nicht der Gesprächsverlauf. Reviews laufen **je PR-Gruppe**, nicht je Task. Begründung: In einer langen Sitzung liest jeder Schritt den ganzen, wachsenden Verlauf erneut; das ist der größte Kostentreiber bei Tokens.
- **Verify meldet, Retro hält fest:** Verify weist nach und meldet Befunde, repariert aber nichts; Befunde gehen zurück nach Stufe 6 bzw. als Klasse K oder M. Die Retro setzt nichts selbst um.
- **Retro-Vorschläge werden umgesetzt:** Jeder Vorschlag aus einer Retro endet mit **ja**, **nein** oder **vertagt bis Datum** (Termin im Kalender des Inhabers); „offen“ gibt es nicht. Jedes „ja“ wird ein eigener Change oder eine Task und in `retro.md` mit Verweis nachverfolgt. Vor dem Spec-Gate eines neuen Vorhabens listet Stufe 1 alle nicht umgesetzten Vorschläge früherer Retros; überfällige werden dem Inhaber vorgelegt, bevor die Spec freigegeben wird.
- Nicht jede Änderung braucht den vollen Ablauf: kleine Änderungen (Klasse K) und Mini-Änderungen (Klasse M) regelt `docs/prozess/aenderungsklassen.md`.

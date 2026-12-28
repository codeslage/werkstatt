# Review PR #144 (Plan und Tasks)

## Review #144, `bf60b60` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:15`, `:53` · Testdateien sind auch der Umsetzung zugeordnet → nur dem Testautor zuweisen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:29` · `previews.test.ts` läuft in keinem CI-Job → Aufruf einplanen. Umsetzung: ✅ T-19.
- 🔴 GPT-6.2 Sol · `plan.md:72`, `tasks.md:22` · `check-private` ist in den Kundenrepos nicht dauerhaft eingebunden → vor Commit und Push. Umsetzung: ✅ Git-Hooks in T-12, T-16, T-23.
- 🟡 GPT-6.2 Sol · `tasks.md:4` · Freigabestatus widersprüchlich → abgleichen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 3 🔴 · 5 🔴 · 6 🔴 · 12 🟡 · 9 –

## Nachprüfung #144, `8274efb` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:14`, `:30` · `lighthouserc.json` und `upload.test.ts` liegen noch im Bereich der Umsetzung → ausnehmen. Umsetzung: ✅ dazu eine Regel für alle Testpfade.
- 🔴 GPT-6.2 Sol · `tasks.md:32` · Browser-Speicher der Anmeldung fehlt in T-22 → vollständiger Nachweis zu AK-9. Umsetzung: ✅

Checkliste 1–12: ✅ außer 3 🔴 · 9 –

## Zweite Nachprüfung #144, `e58e5ab` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:37` · T-27 kann vor Pilotseite A starten → T-17 als Voraussetzung. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:53` · Ganzer Ordner `testing/` reserviert, T-13 braucht dort `pinned.ts` → Dateien einzeln nennen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:14` · Lighthouse-Erstlauf ohne Seite nicht möglich → Testaufbau vorab. Umsetzung: ✅ Regel „Testaufbau vorab“.
- 🔴 GPT-6.2 Sol · `tasks.md:38` · Datenschutz-Grundlage wird vor dem ersten echten Upload nicht erneut geprüft → ergänzen. Umsetzung: ✅ T-21, T-28.

Checkliste 1–12: ✅ außer 1 🔴 · 2 🔴 · 3 🔴 · 6 🔴 · 12 🔴 · 9 –

## Dritte Nachprüfung #144, `5d7dab6` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:80` · Eine Testvorschau belegt die Trennung von A und B nicht → zwei. Umsetzung: ✅ `test-a`, `test-b`.
- 🔴 GPT-6.2 Sol · `plan.md:84` · Sperre wird nicht auf allen Adressen geprüft → vor und nach dem Upload. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:92` · Niemand erfasst Frist und Löschung → Verantwortlicher, Termin, Kontrolle. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:26`, `:33` · Tests der Kundenrepos laufen in keiner CI → Workflow festlegen. Umsetzung: ✅ dazu Git-Hook, weil GitHub Free privat keinen Pflicht-Check erzwingt.

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 12 🔴 · 9 –

## Vierte Nachprüfung #144, `40028c0` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:84` · Schutz neuer Adressen wird erst nach dem echten Upload geprüft → vorher mit erfundenen Daten nachweisen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:74` · `main` der Kundenrepos ist nicht geschützt (Artikel III) → serverseitig schützen. Umsetzung: mit GitHub Free nicht möglich; verbindliche Entscheidung des Inhabers als Gate vor dem ersten Kundenrepo (T-16).
- 🔴 GPT-6.2 Sol · `tasks.md:22` · Nachweis für die Workflows der Kundenrepos liegt vor deren Entstehung → je Repo eigener Nachweis. Umsetzung: ✅ T-16, T-23.
- 🔴 GPT-6.2 Sol · `plan.md:75` · Kostenlimit wird erst nach dem Testentwurf geprüft → vor den ersten KI-Aufruf ziehen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 7 🔴 · 11 🔴 · 9 –

## Fünfte Nachprüfung #144, Arbeitsstand nach `40028c0` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:74` · Git-Hook ersetzt den Schutz von `main` nicht → Konflikt mit AK-16 vorher verbindlich lösen. Umsetzung: ✅ Gate in T-16.
- 🔴 GPT-6.2 Sol · `tasks.md:52` · AK-1 und AK-5 fehlen bei den Tests von PR-01 → zuordnen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:33` · Repo B entsteht erst nach dem Testentwurf → vorziehen. Umsetzung: ✅ Regel „Vorbereitung vor dem Testentwurf“.
- 🔴 GPT-6.2 Sol · `tasks.md:38` · Probe-Upload je Zielprojekt fehlt in T-28 → ergänzen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 12 🔴 · 9 –

## Sechste Nachprüfung #144, `0d88374` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:33` · Gate zum Schutz von `main` gilt nur für Repo A → vor T-16 und T-23. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:57` · `pnpm test` startet die Browser-Tests der Kundenrepos nicht → eigener Playwright-Aufruf. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:84` · Probe-Upload belegt nicht den Schutz jeder neuen Adresse → vorab sichern. Umsetzung: ✅ Platzhalter-Regel wird vor jedem Upload geprüft.

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 9 –

## Siebte Nachprüfung #144, `b7d2869` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:74` · Konflikt zwischen Artikel III und AK-16 vor Stufe 3 lösen. Umsetzung: ✅ Constitution 1.5.0, vom Inhaber freigegeben.
- 🔴 GPT-6.2 Sol · `tasks.md:65` · Workflow von Repo B entsteht vor seinen Tests → Vorbereitung begrenzen. Umsetzung: ✅ Workflow und Hooks in T-24.
- 🔴 GPT-6.2 Sol · `tasks.md:36` · Probe der Anleitung ohne Soll → festlegen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 1 🔴 · 2 🔴 · 3 🔴 · 5 🔴 · 12 🔴 · 9 –

## Achte Nachprüfung #144, `3cfacb0` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `docs/adr/0020:31` · Upload-Token darf die Access-Regel nicht lesen → Leserechte festlegen, Abbruch testen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:26` · Nachweis für die Sperre von `main` fehlt → je Repo. Umsetzung: ✅ T-12, T-16, T-24.
- 🔴 GPT-6.2 Sol · `changes/2026-12-27-main-in-privaten-repos.md:20` · Keine Übergangsregel für bestehende private Repos → festlegen. Umsetzung: ✅ bis 2027-01-31, vom Inhaber freigegeben.

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 12 🔴 · 9 –

## Neunte Nachprüfung #144, Arbeitsstand nach `3cfacb0` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `governance.md:37` · Übergang widerspricht dem Wortlaut von Artikel III → dort verankern. Umsetzung: ✅ Inhalt wie vom Inhaber freigegeben.
- 🔴 GPT-6.2 Sol · `tasks.md:63` · Neue Kundenrepos haben während der Vorbereitung keinen Hook → vor dem ersten Push. Umsetzung: ✅
- 🟡 GPT-6.2 Sol · Rechtschreibung → ein unbekanntes Wort ersetzen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 5 🔴 · 12 🟡 · 9 –

## Zehnte Nachprüfung #144, `ad1af6b` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:63` · Erster PR ohne Zielbranch und ohne grünen Lauf → Reihenfolge regeln. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:35` · Lighthouse für Pilotseite B fehlt → festschreiben. Umsetzung: ✅ T-17 und T-25.
- 🟡 GPT-6.2 Sol · Change-Seite `:34` · Verweis auf T-23 statt T-24 → korrigieren. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 12 🟡 · 9 –

## Elfte Nachprüfung #144, `c5376c7` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:63` · Erster PR der Kundenrepos bliebe ohne Testdateien rot → zuerst nur Build und Secret-Scan. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:83` · Datenschutz-Grundlage nur vor dem ersten Upload geprüft → vor jedem. Umsetzung: ✅ mit Abbruchtest.

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 6 🔴 · 12 🔴 · 9 –

## Zwölfte Nachprüfung #144, `6f1c306` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:57` · Unit-Aufruf in Repo A ohne Testdatei → Aufrufe je Repo festlegen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:137` · Nachweis zu AK-3 prüft gleiche Bauteile nicht → ergänzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `docs/prozess/release.md:53` · Merge-Regel verlangt weiter einen Pflicht-Check → an Artikel III angleichen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 3 🔴 · 5 🔴 · 12 🔴 · 9 – · 10 –

## Dreizehnte Nachprüfung #144, `002a569` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:29` · Gelöschte Testvorschauen erscheinen als Drift → über den Code abbauen. Umsetzung: ✅ T-22.
- 🔴 GPT-6.2 Sol · `plan.md:121` · Kundenzugänge vor der Datenschutz-Prüfung → an T-28 binden. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `docs/prozess/release.md:55` · Übergangsfrist fehlt → verweisen, CI-Pflicht festhalten. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 11 🔴 · 12 🔴 · 8 – bis 10 –

## Vierzehnte Nachprüfung #144, `b67706a` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:32` · T-22 nennt `previews.tf` und die Reihenfolge des Abbaus nicht → ergänzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `docs/prozess/release.md:55` · Merge-Regel nennt keine erwarteten Jobs → festlegen. Umsetzung: ✅ Sammel-Job `ci-ok` auch in privaten Repos.

Checkliste 1–12: ✅ außer 1 🔴 · 2 🔴 · 5 🔴 · 12 🔴 · 9 –

## Fünfzehnte Nachprüfung #144, `3405ceb` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `docs/prozess/release.md:55` · Ein PR kann seine eigenen Pflichtprüfungen entfernen → mit `main` vergleichen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:150` · Live-Test könnte ohne geprüfte Datei grün sein → Konfiguration und Live trennen, null Dateien sind ein Fehler. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 12 🔴 · 9 – · 10 –

## Sechzehnte Nachprüfung #144, `96385af` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:57` · Lighthouse der Pilotseiten läuft nicht in der CI → Pflichtprüfung. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `docs/prozess/release.md:55` · Abgeschwächte Prüfschritte fallen nicht unter die Regel → aufnehmen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:72` · KI-Sitzung ohne privaten Ordner kann nicht pushen → Ablauf festlegen. Umsetzung: ✅ Claude committet lokal, der Inhaber pusht.

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 12 🔴 · 9 – · 10 –

## Siebzehnte Nachprüfung #144, `038af7b` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `docs/prozess/release.md:55` · Ausnahme könnte abgeschwächte Tests erlauben → an Artikel II binden. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:150` · Drift-Check bräuchte die Dateiliste echter Stände → vollständige Prüfung lokal, im Drift-Check nur ohne Kundendaten. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:59` · AK-18 ohne Abnahmetest in PR-07 → zuordnen. Umsetzung: ✅ `guard.test.ts` in beiden Kundenrepos.

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 6 🔴 · 12 🔴 · 9 –

## Achtzehnte Nachprüfung #144, `5b0f754` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:63` · Erster PR der Kundenrepos hätte `ci-ok` ohne Abnahmetest → nur ein erster PR mit Tests. Umsetzung: ✅ Ablauf neu gefasst.
- 🔴 GPT-6.2 Sol · `plan.md:146` · Browser-Test prüft echte Kontaktangaben nicht → lokal gegen den echten Build. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:85` · Abbau über den Code nur für Testvorschauen beschrieben → für alle. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 12 🔴 · 9 –

## Neunzehnte Nachprüfung #144, `8d92e7d` und `0126f69` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:76` · Ausweichregel schützt echte Daten nicht, wenn die Lesesperre versagt → blockieren, getrennte Umgebung. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:80` · Zugangslisten kämen über den State in die öffentliche CI oder fehlten dort als Sollwert → heraushalten. Umsetzung: ✅ eigene Konfiguration mit eigenem State, nur lokal.
- 🔴 GPT-6.2 Sol · `docs/prozess/release.md:55` · Vergleich erfasst aufgerufene Skripte und Grenzwerte nicht → aufnehmen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 12 🔴 · 9 –

## Zwanzigste Nachprüfung #144, `8dc37a4` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:74` · CI der Kundenrepos prüft Code-Qualität nach Artikel XV nicht → aufnehmen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:29` · Lockdatei für das neue OpenTofu-Modul fehlt → einplanen. Umsetzung: ✅
- 🟡 GPT-6.2 Sol · Change-Seite `:35` · Folge-Change ohne Verantwortlichen und Abnahme → ergänzen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 3 🔴 · 9 🔴 · 12 🟡

## Einundzwanzigste Nachprüfung #144, `99a1b1c` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:81` · Build ohne Suchmaschinen-Sperre könnte hochgeladen werden → prüfen und ablehnen. Umsetzung: ✅ T-20.
- 🔴 GPT-6.2 Sol · `CONSTITUTION.md:26` · Bedingung „nur der Inhaber hat Schreibrecht“ steht nicht in der Regel → verankern. Umsetzung: ✅ in der Merge-Regel; der freigegebene Wortlaut der Constitution bleibt.

Checkliste 1–12: ✅ außer 2 🔴 · 5 🔴 · 12 🔴 · 9 – · 10 –

## Zweiundzwanzigste Nachprüfung #144, `3984e6b` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:38` · Anlegen der Projekte `a` und `b` ist nicht eingeplant → in T-28 aufnehmen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 5 🔴 · 12 🔴 · 9 –

## Dreiundzwanzigste Nachprüfung #144, `1b1c661` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `tasks.md:38` · Trennung der Kunden nur an den Testprojekten geprüft → auch an `a` und `b`, vor echten Daten. Umsetzung: ✅ T-28.
- 🔴 GPT-6.2 Sol · `plan.md:85` · Offen erreichbarer Stand bliebe bis zur Reaktion online → automatisch entfernen, vorab freigegeben. Umsetzung: ✅ mit Abnahmetest.

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 9 –

## Vierundzwanzigste Nachprüfung #144, `45ddb40` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:85` · Zwischen Prüfung und Veröffentlichung kann sich die Access-Regel ändern → Schutz schon beim Sichtbarwerden. Umsetzung: ✅ zweite Schranke im Stand selbst, mit Abnahmetest.
- 🔴 GPT-6.2 Sol · `tasks.md:38` · Kundenzugänge ändern die Regel, der Nachweis verfällt → danach neu nachweisen. Umsetzung: ✅ T-21, T-28.

Checkliste 1–12: ✅ außer 2 🔴 · 5 🔴 · 6 🔴 · 12 🔴 · 9 –

## Fünfundzwanzigste Nachprüfung #144, `afe2c50` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:83` · Zweite Schranke berücksichtigt den Entzug einer laufenden Sitzung nicht → prüfen. Umsetzung: ✅ Nachfrage beim Anmeldedienst, T-20 und T-22.
- 🔴 GPT-6.2 Sol · `docs/prozess/release.md:55` · Übergang zu `ci-ok` und Repos ohne Code ungeklärt → festlegen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 12 🔴 · 9 –

## Sechsundzwanzigste Nachprüfung #144, `d2db583` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:83` · Sperrliste im neuen Stand wirkt nicht für alte Stände → zur Abrufzeit prüfen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:97` · Constitution-Check ohne Artikel V, X und XVI → ergänzen. Umsetzung: ✅
- 🟡 GPT-6.2 Sol · `plan.md:170` · PR-08 ändert auch Infrastruktur → beschreiben. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 8 🔴 · 11 🔴 · 12 🔴 · 9 –

## Review #148 (Kürzung), `e309746` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:133` · Umfang der Prüfung auf `noindex` unklar → jede HTML-Datei und den Header prüfen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:86` · Schutz jeder Datei und Löschen alter Stände ohne Nachweis → über die Access-Regel und einmal in der Probe nachweisen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:127` · `ci-ok` ohne festgelegte Pflichtjobs → Liste festhalten. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:87` · Protokoll der einzelnen KI-Aufrufe entfallen → Werkzeugprotokoll beibehalten. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 7 🔴 · 12 🔴 · 9 – · 10 –

## Nachprüfung #148, `df8e068` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `plan.md:175` · Review-Regel könnte fehlende Nachweise durchlassen → Artikel II nennen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `tasks.md:33` · Datenschutz-Eintrag vor Pilotseite B nicht erneut geprüft → ergänzen. Umsetzung: ✅ T-28
- 🔴 GPT-6.2 Sol · `plan.md:132` · Platzhalter-Regel vor dem Upload ungeprüft → prüfen. Umsetzung: ✅ Das Skript ruft vorab eine erfundene Stand-Adresse ab.
- 🔴 GPT-6.2 Sol · `plan.md:133` · Header-Prüfung zu ungenau → `noindex` für `/*` verlangen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `plan.md:135` · Cookies und Speicher fehlen in der Probe → ergänzen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 12 🔴 · 9 – · 10 –

Diese Korrekturen hat kein weiteres Review geprüft (Regel „ein Review, eine Nachprüfung“).

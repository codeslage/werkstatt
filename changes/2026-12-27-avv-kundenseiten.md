# Change: AVV-Vorlage für Kundenseiten

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-28
> Bezug: `CONSTITUTION.md` (v1.5.0, Artikel VIII), `docs/prozess/aenderungsklassen.md`, AK-17 und AK-18 in `specs/11-site-kit/spec.md`, Change `2026-12-27-ki-freigegebene-inhalte`
> Notfall: nein

**Einstufung K:** berührt personenbezogene Daten, ändert aber kein Verhalten für Nutzer.

## Ziel

Für Kundenseiten braucht codeslage einen AVV mit dem Kunden und AVVs mit den eigenen Dienstleistern. Dieser Change klärt, in welchen Tarifen Anthropic, OpenAI, Cloudflare und GitHub einen AVV anbieten, und legt eine Vertragsvorlage an. Der Kunde wählt zwischen einer Fassung mit und einer ohne Cloud-KI (Ergänzung des Inhabers vom 2026-12-27). Der Inhaber hat am selben Tag entschieden, dass alle Tarife vorerst bleiben und Claude Pro durch Claude Team ersetzt werden soll, bevor Claude für einen bezahlten Auftrag arbeitet. Dienste ohne AVV bekommen deshalb keine personenbezogenen Kundendaten, und der Vertrag legt das offen. Die vorläufige Ausnahme für die zwei Pilotseiten (#142) bleibt unverändert.

## Änderung

| Datei                               | Änderung                                                                                                              |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `docs/vorlagen/avv-kundenseiten.md` | neu: eine Vertragsvorlage nach Art. 28 DSGVO für beide Fassungen; Unterschiede nur in § 6 und Anlage 4                |
| `docs/dsgvo.md`                     | neue Abschnitte „AVV nach Tarif und Kosten“ und „Geplanter Wechsel zu Claude Team“; Status von GitHub Free korrigiert |
| `project-words.txt`                 | Fachwörter der Vorlage                                                                                                |

**Bewusst nicht geändert:** Tarife, `docs/kosten.md`, die Ausnahme für die Pilotseiten und das Vorhaben 11. Es wurde kein Vertrag abgeschlossen.

**Verworfen:** Cloud-KI für Namen, Porträts und Kontaktdaten, solange die Tarife keinen AVV haben. Fassung 1 umfasst deshalb nur Inhalte ohne Personenbezug.

**Verhältnis zu Vorhaben 11:** Die Vorlage folgt AK-17 und AK-18: keine personenbezogenen Kundendaten in Repos, Upload direkt in die Vorschau, Löschung der Vorschau nach spätestens 30 Tagen.

## Risiko & Rückweg

- Ein Text ohne Namen kann trotzdem auf eine Person zurückführen. Gegenmaßnahme: Texte über Personen sind ausgeschlossen, im Zweifel keine Cloud-KI, Fassung 2 als Alternative, rechtliche Prüfung.
- Kundendaten geraten aus Gewohnheit auf GitHub oder in eine KI-Sitzung. Gegenmaßnahme: getrennte lokale Ablage, Maßnahmen in Anlage 2.
- Preise und Bedingungen ändern sich. Gegenmaßnahme: Prüfdatum und Links, erneute Prüfung vor jeder Unterschrift.
- Die Ausnahme für Pilotseiten erlaubt mehr als die Vorlage. Gegenmaßnahme: Hinweis in der Vorlage, rechtliche Klärung vor einer Unterschrift.
- Rückweg: Revert.

## Nachweis

Abgleich der Vorlage mit Art. 28 DSGVO:

| Vorgabe                                                     | Stelle in der Vorlage |
| ----------------------------------------------------------- | --------------------- |
| Abs. 3 Satz 1: Gegenstand, Dauer, Art, Zweck, Daten         | § 1, Anlage 1         |
| Abs. 3 lit. a: dokumentierte Weisung, Drittländer           | § 2, § 5 Abs. 6       |
| Abs. 3 lit. b: Vertraulichkeit                              | § 4 Abs. 1            |
| Abs. 3 lit. c: Sicherheit                                   | § 4 Abs. 2, Anlage 2  |
| Abs. 2, 4 und Abs. 3 lit. d: Unterauftragnehmer             | § 5, Anlage 3         |
| Abs. 3 lit. e: Rechte der betroffenen Personen              | § 7 Abs. 1            |
| Abs. 3 lit. f: Pflichten aus Art. 32 bis 36                 | § 7 Abs. 2, § 8       |
| Abs. 3 lit. g: Löschung oder Rückgabe                       | § 10                  |
| Abs. 3 lit. h: Nachweise, Kontrollen, rechtswidrige Weisung | § 9, § 2 Abs. 3       |

| Prüfung                                                          | Testart       | Ergebnis                                          |
| ---------------------------------------------------------------- | ------------- | ------------------------------------------------- |
| Tarife und Preise auf den Anbieterseiten                         | manuell       | ✅ 2026-12-27                                     |
| Grenzen aus AK-18 (Freigabe, Dritte, Endkunden) in § 6 Fassung 1 | manuell       | ✅ 2026-12-27                                     |
| Löschfristen, Speicherort, Drittländer auf den Anbieterseiten    | manuell       | ✅ 2026-12-27, offene Punkte in Anlage 3 markiert |
| Formatierung, Rechtschreibung, Öffentlich-Scan                   | automatisiert | ✅ lokal                                          |
| Rechtliche Prüfung der Vorlage                                   | manuell       | ⬜ vor der ersten Unterschrift                    |

## Modell und Arbeitszeit

Ausführendes Modell Claude Opus 5.6, Ausweichmodell Claude Sonnet 5.5 (deutsche Texte und Recherche laut `modelle.md`; dort ist noch Opus 5.5 eingetragen).

| Was                               | Modell          | Start | Ende  | Dauer |
| --------------------------------- | --------------- | ----- | ----- | ----- |
| Recherche und Entwurf             | Claude Opus 5.6 | 12:26 | 12:30 | 0:04  |
| Zwei Fassungen, Löschfristen, USA | Claude Opus 5.6 | 14:21 | 14:23 | 0:02  |
| Umgang mit Diensten ohne AVV      | Claude Opus 5.6 | 14:24 | 14:25 | 0:01  |
| Geplanter Wechsel zu Claude Team  | Claude Opus 5.6 | 17:31 | 17:31 | 0:00  |
| Ausnahme für Pilotseiten          | Claude Opus 5.6 | 17:44 | 17:45 | 0:01  |
| Abgleich mit #142 bis #144        | Claude Opus 5.6 | 01:44 | 01:44 | 0:00  |
| Befunde aus dem Review umsetzen   | Claude Opus 5.6 | 02:04 | 02:25 | 0:21  |

## Constitution-Kurzcheck

| Artikel                 | Bewertung | Anmerkung                                                                                                                                                                                   |
| ----------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VIII Datenschutz & EU   | ⚠️        | Kein AVV mit Anthropic, OpenAI und GitHub (Tarife bleiben); ausgeglichen, indem sie keine personenbezogenen Kundendaten bekommen; die Ausnahme für die Pilotseiten steht in `docs/dsgvo.md` |
| IX Mensch im Loop       | ✅        | Freigabe durch den Inhaber liegt vor; rechtliche Prüfung vor der ersten Unterschrift steht aus                                                                                              |
| XII Offen dokumentieren | ✅        | Vorlage ohne Kundendaten; ausgefüllte Verträge nur in der lokalen Kundenablage                                                                                                              |

## Review

Geprüft hat GPT-6.2 Sol über Codex in frischem Kontext. Befunde gekürzt; genannt ist der geprüfte Stand, die Korrektur kommt mit dem nächsten Commit:

- `9d08165`: 🔴 Vorlage lässt Kundenzugänge vor den Nachweisen aus AK-17 zu → sperren, bis der Eintrag in `docs/dsgvo.md` steht. Umsetzung: ✅
- `9d08165`: 🔴 Freigabe je Vorschaustand und Löschung alter Stände fehlen → ergänzen. Umsetzung: ✅
- `9d08165`: 🔴 Ende der Pilot-Ausnahme missverständlich → denselben Endpunkt nennen. Umsetzung: ✅
- `7a95815`: 🔴 Fassung 1 geht über AK-18 hinaus → Geltungsbereich festlegen. Umsetzung: ✅ nicht für Vorhaben 11; dort gilt nur die Ausnahme.
- `7a95815`: 🔴 Löschfrist alter Vorschaustände widersprüchlich → kürzere Frist geht vor, Nachweis vor dem ersten Zugang. Umsetzung: ✅
- `7a95815`: 🔴 Rechtswidrige Weisung nach Bestätigung ausführbar → ausschließen. Umsetzung: ✅
- `ff448f8`: 🔴 Sperre greift nicht, wenn ein Nachweis später wegfällt → dauerhaft prüfen. Umsetzung: ✅
- `ff448f8`: 🔴 Löschfrist für Protokolle beim Hoster offen → Pflichtfeld vor dem Livegang. Umsetzung: ✅
- `ff448f8`: 🔴 Freigabe von KI-Ergebnissen vor der Veröffentlichung fehlt → festschreiben. Umsetzung: ✅ § 2 Absatz 5
- `9be1624`: 🔴 Löschfrist für übrige Kopien bei Cloudflare offen → Pflichtfeld vor dem Hosting. Umsetzung: ✅
- `9be1624`: 🔴 Kostenlimit für Cloud-KI fehlt → Maßnahme in Anlage 2. Umsetzung: ✅
- `9be1624`: 🟡 Rechtschreibprüfung rot → korrigieren. Umsetzung: ✅
- `6957204`: 🔴 Dauerhafter Nachweis je KI-Sitzung fehlt → Maßnahme in Anlage 2. Umsetzung: ✅
- `6957204`: 🟡 ChatGPT Business mit 1 Platz nur für manche Kunden → kennzeichnen. Umsetzung: ✅ auf der Hilfeseite bestätigt
- `316d4fb`: 🔴 KI-Entwürfe gehen ohne Freigabe an den Kunden → Freigabe vor jeder Weitergabe. Umsetzung: ✅
- `316d4fb`: 🔴 Verbindliche Maßnahmen lassen sich streichen → nur bei nicht vereinbarter Verarbeitung. Umsetzung: ✅
- `316d4fb`: 🔴 Löschung nach versehentlicher Eingabe in Cloud-KI fehlt → regeln. Umsetzung: ✅ § 6
- `ff0c570`: 🔴 Livegang ohne dokumentierte Nachweise möglich → Sperre auch für das Hosting. Umsetzung: ✅
- `07c4670`: 🔴 Freigabe durch Inhaber und Kunde nur für KI-Ergebnisse geregelt → für jede Fassung. Umsetzung: ✅
- `07c4670`: 🔴 Weiterbetrieb bei weggefallener Grundlage offen → Verarbeitung aussetzen. Umsetzung: ✅
- `e341dbd`: 🔴 Fassung 1 lässt Claude Pro für bezahlte Aufträge zu → erlaubte Dienste je Auftrag nennen. Umsetzung: ✅
- `e341dbd`: 🔴 Aussetzen ohne Grundlage nur als Hinweis geregelt → in den Vertrag. Umsetzung: ✅ § 5 Absatz 6
- `e341dbd`: 🟡 Claude Team verlangt zwei Mitglieder → als offene Voraussetzung festhalten. Umsetzung: ✅ auf der Hilfeseite bestätigt
- `b781fec`: 🔴 Aussetzen gilt nicht bei weggefallenem AVV → ergänzen. Umsetzung: ✅ § 5 Absatz 6
- `b781fec`: 🟡 Spalte „Grundlage“ nennt bei GitHub noch den AVV → entfernen. Umsetzung: ✅
- `897db2a`: 🔴 Mit dem Hosting entfällt auch die Vorschau aus Anlage 3 → getrennte Zeilen. Umsetzung: ✅
- `897db2a`: 🔴 Ablageort des KI-Nachweises fehlt → privates Repo der Kundenseite. Umsetzung: ✅
- `cd729e5`: 🔴 Prüfung der Grundlage erst ab der Grenze des EWR → ab der Grenze der EU. Umsetzung: ✅
- `cd729e5`: 🔴 Ausnahme von der Löschpflicht weiter als Art. 28 → auf Recht der EU und der Mitgliedstaaten begrenzen. Umsetzung: ✅
- `91aba18`: 🔴 Anlage 1 nennt für die Vorschau keine Entwurfsinhalte → ergänzen. Umsetzung: ✅
- `91aba18`: 🔴 Speicherort der Zweitkopie offen → EU, Dienstleister nur mit AVV. Umsetzung: ✅
- `3b8067c`: 🔴 Ersatzanbieter ohne Nachweise möglich → dieselben Nachweise verlangen. Umsetzung: ✅
- `3b8067c`: 🔴 Erinnerung kann die Löschfrist verlängern → Fristen für Erinnerung und Löschung nennen. Umsetzung: ✅ § 10
- `3b8067c`: 🟡 § 1 sagt Hosting auch beim Kundenkonto zu → streichbar machen. Umsetzung: ✅
- `6e4a441`: 🔴 Entzug des Zugangs wirkt nicht erkennbar auf laufende Sitzungen → festschreiben. Umsetzung: ✅
- `6e4a441`: 🔴 Volle Nachweise beim Ersatzanbieter stehen nur in den Hinweisen → in den Vertrag. Umsetzung: ✅ § 5 Absatz 7
- `6e4a441`: 🟡 Zwei verschiedene Auslöser für Claude Team → nur noch einer. Umsetzung: ✅
- `ec783c3`: 🔴 Wechsel von Fassung 2 zu Fassung 1 unklar → Fassung 1 samt Anlage 4 übernehmen. Umsetzung: ✅
- `ec783c3`: 🔴 Widerruf einzelner Freigaben wirkt nicht bei veröffentlichten Inhalten → sperren. Umsetzung: ✅
- `ec783c3`: 🟡 Auslöser auf dieser Seite weicht ab → angleichen. Umsetzung: ✅

Die Korrekturen zu `ec783c3` und die Zusammenführung mit `main` wurden nicht erneut geprüft. Der Inhaber hat den Merge am 2026-12-28 trotzdem freigegeben, sobald die CI grün ist.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-28 (Chat: Vorlage, Datenschutz-Doku, Change-Seite und Merge bei grünem Review und grüner CI)

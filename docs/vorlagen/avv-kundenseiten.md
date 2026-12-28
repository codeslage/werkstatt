# Vorlage: Vertrag zur Auftragsverarbeitung für Kundenseiten

> Status: **Entwurf** · Stand: 2026-12-28 · Bezug: Constitution VIII und IX, `docs/dsgvo.md`, AK-17 und AK-18 in `specs/11-site-kit/spec.md`
> Entwurf mit KI-Hilfe, keine Rechtsberatung. Vor der ersten Unterschrift prüft ihn eine fachkundige Person.

## Hinweise zum Ausfüllen (nicht Teil des Vertrags)

- **Ausgefüllte Verträge gehören nur in die lokale Kundenablage** (Ordner auf dem Rechner des Inhabers), nie hierher und nicht auf GitHub. Platzhalter stehen in `[eckigen Klammern]`.
- **Nur Zutreffendes zusagen:** Anlage 2 enthält Zusagen, die der Inhaber vorher einzeln prüft. In Anlage 3 bleiben nur Dienste stehen, die für diesen Kunden genutzt werden und für die ein AVV gilt.
- **Wann der Vertrag nötig ist:** sobald codeslage personenbezogene Daten im Auftrag des Kunden verarbeitet. Dazu gehören das Hosting der Seite im Konto von codeslage und das Einpflegen von Namen, Fotos oder Kontaktdaten. Hostet der Kunde im eigenen Konto, schließt er den AVV mit dem Hoster selbst; dann entfallen „hostet“ in § 1 und die Zeile „Hosting“ in Anlage 1 und Anlage 3. Die Zeile „Vorschau“ bleibt, solange codeslage eine Vorschau betreibt.
- **Zwei Fassungen, ein Text:** Der Kunde wählt in § 6. Alles andere gilt für beide Fassungen und wird nur hier gepflegt. Vor dem Versand wird Folgendes gelöscht:

| Gewählt                      | Löschen                                                               |
| ---------------------------- | --------------------------------------------------------------------- |
| **Fassung 1: mit Cloud-KI**  | § 6 Fassung 2                                                         |
| **Fassung 2: ohne Cloud-KI** | § 6 Fassung 1 und die ganze Anlage 4; „versehentliche Eingabe“ bleibt |

- **Kein AVV mit KI-Anbietern und GitHub:** codeslage nutzt Claude Pro, ChatGPT Plus und GitHub Free. Für diese Tarife gibt es keinen AVV oder er ist nicht belegt (`docs/dsgvo.md`, „AVV nach Tarif und Kosten“). Sie bekommen deshalb in **beiden** Fassungen keine personenbezogenen Daten im Auftrag des Kunden und stehen nicht in Anlage 3. Der Vertrag sagt das dem Kunden offen (§ 5 Absatz 8).
- **Geltungsbereich von Fassung 1:** Sie ist für Kundenaufträge nach dem Vorhaben 11 gedacht. Im Vorhaben 11 selbst gilt AK-18: Echte Kundeninhalte verarbeitet Cloud-KI dort nur nach der Ausnahme in `docs/dsgvo.md`, nicht auf Grundlage von Fassung 1. Außerhalb des Vorhabens gelten die Regel und die Kundenwahl in `docs/dsgvo.md`: keine Daten Dritter ohne AVV, echte Inhalte nur nach dokumentierter Wahl. Fassung 1 hält beides ein, weil sie nur Inhalte ohne Personenbezug zulässt und die Wahl festhält.
- **Pilotseiten mit Zustimmung zur Cloud-KI:** Für die zwei unbezahlten Pilotseiten gilt die vorläufige Ausnahme in `docs/dsgvo.md`. Sie erlaubt mehr als § 5 Absatz 8 und § 6. Diese Vorlage deshalb dort nicht unverändert verwenden; vorher rechtlich klären, wie beides zusammenpasst.
- **Vorschau und Livegang erst nach dem Eintrag:** Vor dem ersten Kundenzugang, vor dem ersten Upload echter Inhalte und vor dem Livegang einer Kundenseite stehen für Vorschau und Hosting jeweils in `docs/dsgvo.md`: Dienst, Ort, abgeschlossener AVV, gültige Grundlage für die Übermittlung und die Löschfristen für Zugänge, Protokolle, Seiteninhalte und Vorschauinhalte samt alten Ständen (Artikel VIII, AK-17). Der Eintrag für die eigene Webseite von codeslage genügt nicht. Bis dahin ist alles drei gesperrt. Fällt ein Nachweis später weg, z. B. die Grundlage für die Übermittlung, setzt der Inhaber die betroffene Verarbeitung sofort aus: Er sperrt Zugänge und Uploads, nimmt die Seite dort offline und informiert den Kunden. Weiter geht es erst mit dokumentiertem neuem Nachweis oder bei einem anderen Hoster, für den alle Nachweise vorher eingetragen sind. Er prüft das vor jedem Upload. Dort steht auch, wie die Löschung alter Stände bei Cloudflare nachgewiesen ist. Dieser Eintrag fehlt noch.
- **Später Claude Team:** Der Wechsel ist geplant, bevor Claude für bezahlte Aufträge arbeitet. Erst danach darf Anthropic in Anlage 3 stehen; vorher § 5 Absatz 8, § 6 und Anlage 4 anpassen (`docs/dsgvo.md`, „Geplanter Wechsel zu Claude Team“).
- **Offen für die rechtliche Prüfung:** ob ein Text ohne Namen und Kontaktdaten in Fassung 1 wirklich keinen Personenbezug mehr hat. Bei wörtlich veröffentlichten Texten lässt sich die Person oft über eine Suche finden.

---

## Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO

zwischen

**[Name und Anschrift des Kunden]** (Auftraggeber, Verantwortlicher)

und

**[Name und Anschrift des Inhabers von codeslage]** (Auftragnehmer, Auftragsverarbeiter)

### § 1 Gegenstand und Dauer

1. Der Auftragnehmer [erstellt, hostet und pflegt; Nichtzutreffendes streichen] eine Webseite für den Auftraggeber und verarbeitet dabei personenbezogene Daten in dessen Auftrag. Einzelheiten stehen in Anlage 1.
2. Der Vertrag gilt ab Unterzeichnung und solange der Auftragnehmer Daten im Auftrag verarbeitet. Er gilt auch, wenn die Leistung unentgeltlich ist.
3. Bei Widersprüchen zu anderen Vereinbarungen der Parteien geht dieser Vertrag in Fragen des Datenschutzes vor.

### § 2 Weisungen

1. Der Auftragnehmer verarbeitet die Daten nur auf dokumentierte Weisung des Auftraggebers, auch bei Übermittlungen in Drittländer. Weisungen sind dieser Vertrag mit seinen Anlagen und spätere Weisungen in Textform. Mündliche Weisungen bestätigt der Auftraggeber unverzüglich in Textform.
2. Verpflichtet das Recht der EU oder eines Mitgliedstaats den Auftragnehmer zu einer anderen Verarbeitung, teilt er das dem Auftraggeber vorher mit, sofern das Gesetz die Mitteilung nicht wegen eines wichtigen öffentlichen Interesses verbietet.
3. Hält der Auftragnehmer eine Weisung für rechtswidrig, informiert er den Auftraggeber unverzüglich. Er setzt die Ausführung aus, bis die Rechtmäßigkeit geklärt ist oder der Auftraggeber eine rechtmäßige Weisung erteilt. Eine bloße Bestätigung genügt nicht, solange der Rechtsverstoß fortbesteht.
4. Der Auftragnehmer nutzt die Daten nicht für eigene Zwecke, insbesondere nicht für Werbung, Referenzen oder das Training von KI-Modellen.
5. Eine Webseite wird erst veröffentlicht und für Suchmaschinen geöffnet, wenn Auftragnehmer und Auftraggeber die Fassung freigegeben haben, unabhängig davon, ob sie von Hand oder mit KI entstanden ist. Das gilt auch für spätere inhaltliche Änderungen. Ergebnisse von KI gehen schon vorher erst an den Auftraggeber oder andere, wenn der Auftragnehmer sie geprüft und freigegeben hat.

### § 3 Pflichten des Auftraggebers

1. Der Auftraggeber ist für die Rechtmäßigkeit der Verarbeitung verantwortlich, auch für Rechtsgrundlagen, Einwilligungen und die Datenschutzerklärung seiner Webseite.
2. Er übermittelt nur Daten, die für die Webseite nötig sind. Besondere Kategorien personenbezogener Daten (Art. 9 DSGVO, z. B. Gesundheitsdaten) und Daten über Straftaten (Art. 10 DSGVO) übermittelt er nicht.

### § 4 Vertraulichkeit und Sicherheit

1. Der Auftragnehmer setzt nur Personen ein, die zur Vertraulichkeit verpflichtet sind oder einer gesetzlichen Verschwiegenheitspflicht unterliegen. Die Pflicht gilt nach Vertragsende fort.
2. Er trifft die technischen und organisatorischen Maßnahmen nach Art. 32 DSGVO aus Anlage 2. Er darf sie anpassen, wenn das Schutzniveau nicht sinkt. Wesentliche Änderungen teilt er in Textform mit.

### § 5 Unterauftragnehmer

1. Der Auftraggeber genehmigt die in Anlage 3 genannten Unterauftragnehmer.
2. Der Auftraggeber erteilt eine allgemeine Genehmigung für weitere Unterauftragnehmer. Der Auftragnehmer kündigt jede Hinzuziehung oder Ersetzung mindestens 30 Tage vorher in Textform an. Der Auftraggeber kann innerhalb von 14 Tagen nach Zugang aus Gründen des Datenschutzes widersprechen.
3. Nach einem Widerspruch setzt der Auftragnehmer den neuen Unterauftragnehmer für die Daten des Auftraggebers nicht ein. Ist die Leistung ohne ihn nicht zumutbar möglich, kann jede Partei die betroffene Leistung kündigen.
4. Der Auftragnehmer verpflichtet jeden Unterauftragnehmer durch einen Vertrag auf dieselben Datenschutzpflichten, die in diesem Vertrag festgelegt sind. Erfüllt ein Unterauftragnehmer sie nicht, haftet der Auftragnehmer dem Auftraggeber dafür wie für eigenes Verhalten.
5. Ändert ein Unterauftragnehmer die Liste seiner eigenen Unterauftragnehmer, leitet der Auftragnehmer die Information unverzüglich weiter. Einwände des Auftraggebers macht er innerhalb der Fristen des Anbieters geltend.
6. Daten werden außerhalb der EU nur verarbeitet, wenn dafür eine gültige Grundlage besteht. Außerhalb des Europäischen Wirtschaftsraums müssen zusätzlich die Voraussetzungen der Art. 44 ff. DSGVO erfüllt sein. Die jeweilige Grundlage steht in Anlage 3 und in der Datenschutz-Dokumentation des Auftragnehmers; er prüft laufend, ob sie und der Vertrag nach Absatz 4 mit jedem Unterauftragnehmer gelten. Fällt eines davon weg, setzt er die betroffene Verarbeitung sofort aus, sperrt bestehende Zugänge und Uploads, nimmt nötigenfalls die Webseite dort offline und informiert den Auftraggeber. Er nimmt sie erst wieder auf, wenn Vertrag und Grundlage wieder gelten und in beiden dokumentiert sind oder ein anderer Unterauftragnehmer nach Absatz 2 übernimmt, für den dieselben Nachweise vorher vollständig vorliegen.
7. **Nachweise vor dem Betrieb:** Vorschau und Hosting beginnen bei einem Unterauftragnehmer erst, wenn der Auftragnehmer Dienst, Ort, abgeschlossenen Vertrag, gültige Grundlage und die Löschfristen für Zugänge, Protokolle, Seiteninhalte und alte Stände dokumentiert hat. Das gilt für den ersten Betrieb, jeden Wechsel und jede Wiederaufnahme.
8. **Dienste ohne Vertrag nach Art. 28 DSGVO:** Der Auftragnehmer nutzt für Entwicklung und Technik auch Dienste, mit denen kein solcher Vertrag besteht: GitHub (Tarif Free), Claude von Anthropic (Tarif Pro) sowie ChatGPT und Codex von OpenAI (Tarif Plus). Er gibt an diese Dienste keine personenbezogenen Daten weiter, die er im Auftrag verarbeitet. Eine Weisung oder Freigabe des Auftraggebers ändert daran nichts.

### § 6 Einsatz von Cloud-KI

Cloud-KI sind KI-Dienste, die Eingaben auf Servern eines Anbieters verarbeiten. Lokale Modelle laufen nur auf Geräten des Auftragnehmers und sind keine Cloud-KI. Kundeninhalte sind alle Texte, Bilder und Angaben, die der Auftraggeber liefert oder die für seine Webseite entstehen, auch wenn sie öffentlich sind.

#### Fassung 1: mit Cloud-KI

1. **Weisung:** Der Auftragnehmer darf freigegebene Inhalte ohne Personenbezug nur mit diesen Cloud-KI-Diensten bearbeiten: [Dienste und Tarife, deren Bedingungen den Auftrag erlauben, z. B. Codex im Tarif ChatGPT Plus; nicht Claude Pro, weil dort nur nichtgewerbliche Nutzung erlaubt ist]. Andere Cloud-KI-Dienste sind ausgeschlossen. Freigegebene Inhalte sind zum Beispiel Beschreibungen von Leistungen, Abläufe, allgemeine Fragen und Antworten oder Fotos von Produkten.
2. **Freigegeben** sind Inhalte, die der Auftraggeber selbst rechtmäßig veröffentlicht hat oder die er in Textform zur Veröffentlichung freigegeben hat. Der Auftragnehmer hält jede Freigabe in der lokalen Kundenablage fest (Muster in Anlage 4). Im Zweifel gilt ein Inhalt als nicht freigegeben.
3. **Personenbezug entfernen:** Vor der Eingabe ersetzt der Auftragnehmer von Hand oder mit einem lokalen Modell alle Angaben, die eine Person erkennen lassen, durch Platzhalter. Dazu gehören Namen, Firmenname mit Personennamen, Anschrift, Kontaktdaten, Internetadressen und Profile. Die echten Angaben setzt er danach ohne Cloud-KI ein.
4. **Nie in die Cloud-KI** kommen, auch wenn sie öffentlich oder freigegeben sind: Porträts und andere Fotos mit Personen, Texte über Personen (z. B. „Über mich“), Zitate und Kundenstimmen, Impressum, Anfragen, Daten von Kunden des Auftraggebers oder von Besuchern der Webseite, Zugangsdaten sowie Daten nach Art. 9 und Art. 10 DSGVO. Lässt sich der Personenbezug nicht sicher entfernen, gilt dasselbe.
5. **Hinweis:** Die Anbieter verarbeiten Eingaben nach ihren eigenen Bedingungen, auch in den USA. Der Auftragnehmer schaltet das Training mit Eingaben ab und gibt keine Rückmeldungen an den Anbieter, die Kundeninhalte enthalten.
6. **Widerruf:** Der Auftraggeber kann die Weisung oder einzelne Freigaben jederzeit in Textform für die Zukunft widerrufen. Ein Inhalt mit widerrufener Freigabe kommt nicht mehr in Cloud-KI, auch wenn er weiter veröffentlicht ist. Nach einem Widerruf der Weisung gibt der Auftragnehmer keine Kundeninhalte mehr in Cloud-KI ein und bearbeitet sie nur noch von Hand oder mit lokalen Modellen.

#### Fassung 2: ohne Cloud-KI

1. **Weisung:** Der Auftragnehmer gibt keine Kundeninhalte in Cloud-KI ein, auch keine öffentlichen oder freigegebenen. Er bearbeitet sie nur von Hand oder mit lokalen Modellen.
2. **Erlaubt** ist Cloud-KI für Technik und Gestaltung, wenn sie dabei nur Platzhalter oder erfundene Inhalte sieht. Die Kundeninhalte setzt der Auftragnehmer danach ohne Cloud-KI ein.
3. **Trennung:** Cloud-KI hat keinen Zugriff auf die lokale Kundenablage, die Vorschau, Mails und Dateien mit Kundeninhalten. Das gilt auch für automatische Code-Prüfungen und Fehlersuche.
4. **KI-Funktionen anderer Dienste:** Unterauftragnehmer aus Anlage 3 bieten teilweise eigene KI-Funktionen an und nennen dafür KI-Anbieter als weitere Unterauftragnehmer. Der Auftragnehmer nutzt diese Funktionen nicht für Kundeninhalte und schaltet sie ab, soweit das möglich ist.
5. **Wechsel:** Sollen Kundeninhalte später mit Cloud-KI bearbeitet werden, ersetzen die Parteien vorher in Textform diese Fassung durch Fassung 1 samt Anlage 4. Danach braucht jeder Inhalt eine eigene dokumentierte Freigabe.

#### Für beide Fassungen: versehentliche Eingabe

Gelangen personenbezogene Daten oder nicht erlaubte Kundeninhalte in Cloud-KI, löscht der Auftragnehmer die Sitzung und getrennt gespeicherte Dateien unverzüglich beim Anbieter und auf dem eigenen Rechner, spätestens am nächsten Tag. Er informiert den Auftraggeber nach § 8 und nennt dabei die Fristen, nach denen der Anbieter die Daten endgültig entfernt.

### § 7 Unterstützung des Auftraggebers

1. Wendet sich eine betroffene Person an den Auftragnehmer, leitet er die Anfrage unverzüglich weiter und beantwortet sie nicht selbst. Er unterstützt den Auftraggeber mit geeigneten Maßnahmen bei der Erfüllung der Rechte nach Kapitel III DSGVO.
2. Er unterstützt den Auftraggeber unter Berücksichtigung der Art der Verarbeitung und der ihm verfügbaren Informationen bei den Pflichten aus Art. 32 bis 36 DSGVO.

### § 8 Verletzung des Schutzes personenbezogener Daten

1. Der Auftragnehmer meldet dem Auftraggeber jede Verletzung unverzüglich, möglichst innerhalb von 48 Stunden, nachdem sie ihm bekannt wurde.
2. Die Meldung enthält, soweit bekannt: Art der Verletzung, betroffene Personen und Daten nach Kategorie und ungefährer Zahl, wahrscheinliche Folgen und getroffene Maßnahmen. Fehlende Angaben reicht er nach.
3. Meldungen an die Aufsichtsbehörde und an betroffene Personen macht der Auftraggeber.

### § 9 Nachweise und Kontrollen

1. Der Auftragnehmer stellt alle Informationen bereit, die zum Nachweis der Pflichten aus Art. 28 DSGVO nötig sind.
2. Er ermöglicht Überprüfungen einschließlich Inspektionen durch den Auftraggeber oder einen beauftragten, zur Vertraulichkeit verpflichteten Prüfer und trägt dazu bei. Termine werden in der Regel 14 Tage vorher abgestimmt; bei einem konkreten Anlass oder auf Verlangen einer Behörde geht es auch kürzer.

### § 10 Löschung und Rückgabe

1. Nach Ende der Leistung gibt der Auftragnehmer die Daten nach Wahl des Auftraggebers zurück oder löscht sie, spätestens nach 30 Tagen. Trifft der Auftraggeber keine Wahl, erinnert der Auftragnehmer ihn spätestens 14 Tage nach dem Ende der Leistung. Bleibt die Wahl aus, löscht er die Daten spätestens am 30. Tag.
2. Vorhandene Kopien werden ebenfalls gelöscht, auch in Versionsgeschichte und Sicherungen, sofern keine Pflicht zur Speicherung nach dem Recht der EU oder eines Mitgliedstaats besteht. Speicherpflichten aus Drittländern genügen nicht. Für Daten bei Unterauftragnehmern gelten nach der Löschung durch den Auftragnehmer die Fristen aus Anlage 3; bis dahin bleiben die Daten geschützt. Für die geschützte Vorschau gilt immer die kürzere Frist aus Anlage 1, auch für alte Stände beim Unterauftragnehmer und auch, wenn das Hosting weiterläuft; der Auftragnehmer löscht sie dort selbst.
3. Der Auftragnehmer bestätigt die Löschung in Textform.

### § 11 Schlussbestimmungen

1. Die Haftung richtet sich nach Art. 82 DSGVO und den gesetzlichen Vorschriften.
2. Änderungen dieses Vertrags und seiner Anlagen brauchen Textform. § 5 Absatz 2 bleibt unberührt.
3. Ist eine Bestimmung unwirksam, bleiben die übrigen wirksam. Es gilt deutsches Recht.

| Auftraggeber                     | Auftragnehmer                    |
| -------------------------------- | -------------------------------- |
| [Ort, Datum, Name, Unterschrift] | [Ort, Datum, Name, Unterschrift] |

## Anlage 1: Beschreibung der Verarbeitung

Nicht Zutreffendes streichen.

| Tätigkeit              | Zweck                                                     | Daten                                                                                                                                      | Betroffene Personen                                                                            | Löschung                                                                                                                       |
| ---------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Erstellung und Pflege  | Inhalte der Webseite einbauen, ändern                     | Name, Kontaktdaten, Texte, Fotos, Zitate                                                                                                   | Auftraggeber, Mitarbeitende, abgebildete Dritte                                                | nach § 10                                                                                                                      |
| Hosting                | Webseite ausliefern und schützen                          | IP-Adresse, Zeitpunkt, aufgerufene Adresse, Browser und Betriebssystem                                                                     | Besucher der Webseite                                                                          | [konkrete Frist oder prüfbare Löschregel des Hosters; ohne Eintrag kein Livegang]                                              |
| Geschützte Vorschau    | Entwurf beim Hoster speichern und nur Berechtigten zeigen | Seiteninhalte des Entwurfs (Name, Kontaktdaten, Texte, Fotos, Zitate); dazu Mail-Adresse, IP-Adresse, Zeitpunkt und Ergebnis der Anmeldung | Auftraggeber, Mitarbeitende, abgebildete Dritte; vom Auftraggeber benannte Personen mit Zugang | Vorschau samt alten Ständen und Zugänge spätestens 30 Tage nach Livegang oder Abbruch; Protokolle: [Frist aus `docs/dsgvo.md`] |
| Austausch von Inhalten | Material und Freigaben empfangen                          | Mail-Adresse, Inhalt und Anhänge                                                                                                           | Auftraggeber, in Inhalten genannte Dritte                                                      | nach § 10                                                                                                                      |

**Art der Verarbeitung:** Erheben, Speichern, Anpassen, Übermitteln, Veröffentlichen, Löschen. **Weisungsberechtigt:** [Name, Kontakt]. **Ansprechperson beim Auftragnehmer:** [Name, Kontakt].

Die Webseite hat kein Kontaktformular, keinen Login und keine Besuchsmessung. Kommt etwas davon hinzu, wird diese Anlage vorher ergänzt.

## Anlage 2: Technische und organisatorische Maßnahmen

Der Inhaber hakt vor der Unterschrift nur ab, was nachweislich gilt. Nicht Abgehaktes wird vor der Unterschrift umgesetzt. Gestrichen wird eine Zeile nur, wenn die Verarbeitung dazu nicht vereinbart ist, z. B. „Vorschau“ ohne Vorschau.

| Bereich              | Maßnahme                                                                                                                                                                                                                                                                       | Geprüft |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| Zugang               | Zwei-Faktor-Anmeldung auf allen Konten aus Anlage 3                                                                                                                                                                                                                            | ☐       |
| Zugriff              | Kundeninhalte nur in einem eigenen lokalen Ordner je Kunde, Zugriff nur für den Inhaber                                                                                                                                                                                        | ☐       |
| Geräte               | Festplatte verschlüsselt, Bildschirmsperre, automatische Sicherheitsupdates                                                                                                                                                                                                    | ☐       |
| Übertragung          | Webseite und Vorschau nur über HTTPS; Bau auf dem Rechner und direkter Upload zu Cloudflare, nicht über GitHub                                                                                                                                                                 | ☐       |
| Vorschau             | Entwürfe nur nach Anmeldung, je Kunde getrennt, Zugang einzeln entziehbar, der Entzug sperrt auch laufende Sitzungen und den direkten Abruf von Dateien sofort (von Hand geprüft); jeder neue Stand bleibt auch unter direkten Adressen gesperrt, bis der Inhaber ihn freigibt | ☐       |
| Trennung             | keine personenbezogenen Kundendaten auf GitHub, auch nicht in privaten Repos, in der Historie oder in Issues; dort nur Technik und Platzhalter                                                                                                                                 | ☐       |
| Nachvollziehbarkeit  | Änderungen und Freigaben in einer lokalen Versionsgeschichte                                                                                                                                                                                                                   | ☐       |
| Verfügbarkeit        | verschlüsselte zweite Kopie der Kundenablage außerhalb des Rechners, Speicherort in der EU, Wiederherstellung getestet; bei einem Dienstleister nur mit AVV und Eintrag in Anlage 3 und `docs/dsgvo.md`                                                                        | ☐       |
| KI-Nutzung           | Cloud-KI nur nach § 6; kein Zugriff von Cloud-KI-Werkzeugen und ihren Konnektoren auf Kundenablage, Mails und Vorschau; Training abgeschaltet                                                                                                                                  | ☐       |
| KI-Kosten            | Cloud-KI nur mit Festpreis ohne kostenpflichtige Zusatznutzung oder mit gesetztem Kostenlimit, in beiden Fassungen vor der ersten Nutzung geprüft                                                                                                                              | ☐       |
| KI-Nachweis          | je Sitzung ein dauerhafter Eintrag mit Datum, Modell, Zweck und Zahl der Aufrufe, ohne Kundeninhalte; angelegt, bevor das Sitzungsprotokoll gelöscht wird; Ablage im privaten Repo der Kundenseite                                                                             | ☐       |
| Lokale KI-Protokolle | Sitzungsprotokolle von KI-Werkzeugen auf dem Rechner werden nach höchstens 30 Tagen gelöscht                                                                                                                                                                                   | ☐       |
| Regelmäßige Prüfung  | Maßnahmen und Listen der Unterauftragnehmer mindestens einmal im Jahr und bei jedem neuen Dienst                                                                                                                                                                               | ☐       |

## Anlage 3: Unterauftragnehmer

Geprüft auf den Anbieterseiten am 2026-12-27, sofern nicht anders vermerkt. Vor der Unterschrift erneut prüfen und nicht genutzte Zeilen streichen. Alle genannten Anbieter können Daten in den USA verarbeiten.

| Anbieter                                | Leistung                 | Daten                                              | Grundlage für Drittländer                                     | Löschung beim Anbieter                                                                                                                                                      | Voraussetzung                                                                             |
| --------------------------------------- | ------------------------ | -------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Cloudflare, Inc.                        | Hosting (Pages)          | Seiteninhalte, Zugriffsdaten der Besucher          | Data Privacy Framework, ersatzweise Standardvertragsklauseln  | Löschung durch den Auftragnehmer nach § 10, danach beim Anbieter binnen [belegte Frist oder prüfbare Löschregel; ohne Eintrag kein Hosting]; Protokolle: Frist aus Anlage 1 | AVV ist Teil des Self-Serve-Vertrags. Erst nach dem Eintrag in `docs/dsgvo.md` (Hinweise) |
| Cloudflare, Inc.                        | Vorschau (Pages, Access) | Seiteninhalte, Mail-Adressen und Anmeldeprotokolle | Data Privacy Framework, ersatzweise Standardvertragsklauseln  | Vorschau samt alten Ständen durch den Auftragnehmer nach Anlage 1; Protokolle: Frist aus Anlage 1                                                                           | AVV ist Teil des Self-Serve-Vertrags. Erst nach dem Eintrag in `docs/dsgvo.md` (Hinweise) |
| Google [Vertragspartei aus dem Vertrag] | Mail (Workspace)         | Mails und Anhänge                                  | laut Cloud Data Processing Addendum [vor Unterschrift prüfen] | höchstens 180 Tage nach der Löschung                                                                                                                                        | AVV laut `docs/dsgvo.md`, am 2026-12-27 nicht vollständig geprüft                         |

Eigene Unterauftragnehmer: [Cloudflare](https://www.cloudflare.com/gdpr/subprocessors/cloudflare-services/) · Google: [Link aus dem Vertrag].

## Anlage 4: Muster für Freigaben (nur Fassung 1)

„Ich gebe [Text oder Foto mit Fassung oder Link] zur Veröffentlichung auf meiner Webseite frei. Der Inhalt darf ohne Personenbezug mit Cloud-KI nach § 6 bearbeitet werden. Mir ist bekannt, dass mit diesen Anbietern kein Vertrag zur Auftragsverarbeitung besteht.

[Name, Datum]“

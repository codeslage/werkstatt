# 11 – Site-Kit, wiederverwendbare Bauteile für Webseiten: Spec

> Status: **Freigegeben** am 2026-12-27 (AK-1 bis AK-16; danach ergänzt und vom Inhaber bestätigt: AK-17 geschützte Vorschau, AK-18 Kundeninhalte und Cloud-KI)
> Stand: 2026-12-27
> Bezug: `CONSTITUTION.md` (v1.3.0), `01-vision.md` (Prinzip „Wiederverwendbar“), `02-architektur.md` (A1, A9), ADR 0014, `06-webseite`
> SDD-Stufe: 1 Specify

<!-- Nur WAS und WARUM. Keine Technik – die gehört in plan.md. Dieses Repo ist öffentlich: keine Kundennamen, keine Kontaktdaten. -->

## Ziel

codeslage baut kleine Webseiten für Selbstständige. Bisher entsteht jede Seite von Grund auf, obwohl sich die Teile ähneln. Künftig kommen sie aus einem gemeinsamen Werkzeugkasten, dem **Site-Kit**. Eine neue Seite besteht dann aus fertigen Bauteilen, eigenen Inhalten und einem eigenen Aussehen.

Das Kit entsteht nicht auf Vorrat, sondern an einem echten Bedarf:

- **Pilotseite A:** neue Seite für einen lokalen Geschenkservice. Sie bestimmt, welche Bauteile gebaut werden.
- **Pilotseite B:** bestehender Entwurf einer Seite für Massage und Gespräche. Sie wird umgestellt und zeigt, ob die Bauteile wirklich wiederverwendbar sind.

Wer hinter den Pilotseiten steht, ist nur in den privaten Kundenrepos dokumentiert.

## Begriffe

- **Bauteil:** ein Abschnitt oder Element einer Seite, das seine Inhalte von außen bekommt.
- **Theme:** das Aussehen einer Seite, also Farben, Schriften, Abstände und Rundungen.
- **Kundenseite:** Inhalte, Bilder und Theme eines Kunden in einem eigenen privaten Repo.
- **Musterseite:** zeigt alle Bauteile mit erfundenen Inhalten.

## Umfang: Bauteile

| Bauteil                | Aufgabe                                                               | A   | B   |
| ---------------------- | --------------------------------------------------------------------- | --- | --- |
| Grundgerüst            | Seitentitel, Beschreibung, Angaben für Suchmaschinen, Sperre bis live | x   | x   |
| Kopf- und Fußbereich   | Navigation, Links zu den Pflichtseiten                                | x   | x   |
| Einstieg               | Leitsatz, Bild oder Logo, Handlungsaufruf                             | x   | x   |
| Leistungen             | Liste oder Karten, Preis optional                                     | x   | x   |
| Galerie                | Arbeitsbeispiele mit Bildbeschreibung                                 | x   |     |
| Anlässe                | kurze Stichworte, wofür das Angebot passt                             | x   |     |
| Ablauf                 | Schritte von der Anfrage bis zum Ergebnis                             | x   | x   |
| Über mich              | Porträt und Text                                                      | x   | x   |
| Häufige Fragen         | Frage und Antwort                                                     | x   | x   |
| Kontakt                | Telefon, Mail, optional Link zu Profil oder Buchung                   | x   | x   |
| Rahmen für Pflichttext | Impressum und Datenschutz, Text kommt von der Kundenseite             | x   | x   |

Dazu kommt der Zugangsschutz für die Vorschau der Entwürfe (AK-17). Er ist kein Bauteil, sondern liegt vor der Seite.

## Nicht im Umfang

- Umstellung von `codeslage.de` auf das Kit; dort läuft die Neupositionierung (Vorhaben 10)
- Kontaktformular, Newsletter, Shop, Bezahlung, Login für Besucher der öffentlichen Seite, eingebettete Karten oder Social-Media-Feeds
- Kundenstimmen und Geschenk-Konfigurator; sie kommen erst, wenn ein Kunde sie braucht
- Redaktionssystem zum Bearbeiten im Browser
- automatische Änderungs-Pipeline für Kundenwünsche
- Livegang der Pilotseiten mit eigener Domain; er folgt je Seite als eigener Schritt nach der Freigabe (Frage 2)

## User Stories / Anforderungen

- Als **Inhaber** möchte ich eine neue Kundenseite aus vorhandenen Bauteilen zusammensetzen, damit ich nur noch Inhalte und Aussehen erarbeite.
- Als **Inhaber** möchte ich das Aussehen einer Seite an einer Stelle ändern, damit Geschmacksfragen keine Umbauten auslösen.
- Als **Inhaber** möchte ich selbst entscheiden, wann eine Kundenseite eine neue Fassung des Kits bekommt, damit sich keine Seite ungewollt ändert.
- Als **Inhaber** möchte ich alle Bauteile auf einer Musterseite sehen, damit ich sie auswählen und zeigen kann.
- Als **Kunde** möchte ich eine Seite, die nach mir aussieht und nicht nach einer Vorlage.
- Als **Kunde** möchte ich den Entwurf meiner Seite auf dem eigenen Handy ansehen, bevor sie öffentlich ist.
- Als **Besucher** möchte ich auf dem Handy schnell sehen, was angeboten wird, und direkt anrufen oder schreiben können.
- Als **Besucher** möchte ich nicht getrackt werden und keinen Cookie-Banner wegklicken müssen.

## Akzeptanzkriterien

| ID    | Kriterium                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Nachweis (Testart)                                                                     |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| AK-1  | Die Musterseite zeigt jedes Bauteil aus der Tabelle „Umfang“ mit erfundenen Inhalten                                                                                                                                                                                                                                                                                                                                                                                              | automatisiert (Browser)                                                                |
| AK-2  | Das Kit enthält keine Namen, Kontaktdaten, Texte oder Bilder von Kunden und keine festen Texte über codeslage                                                                                                                                                                                                                                                                                                                                                                     | automatisiert (Öffentlich-Scan) + Review                                               |
| AK-3  | Die Musterseite lässt sich mit zwei verschiedenen Themes anzeigen. Dabei ändern sich nur die Theme-Angaben, nicht Bauteile oder Inhalte                                                                                                                                                                                                                                                                                                                                           | automatisiert (Browser)                                                                |
| AK-4  | Fehlt eine Pflichtangabe oder ist sie ungültig, entsteht keine Seite, und die Meldung nennt Bauteil und Angabe                                                                                                                                                                                                                                                                                                                                                                    | automatisiert                                                                          |
| AK-5  | Fehlt eine optionale Angabe (z. B. Preis, Profil-Link), erscheint weder eine leere Stelle noch ein toter Link                                                                                                                                                                                                                                                                                                                                                                     | automatisiert (Browser)                                                                |
| AK-6  | Musterseite und Pilotseiten sind bei 375 px Breite und am Desktop ohne waagerechtes Scrollen nutzbar                                                                                                                                                                                                                                                                                                                                                                              | automatisiert (Browser, zwei Größen)                                                   |
| AK-7  | Musterseite und Pilotseiten sind per Tastatur bedienbar. Eine automatische Prüfung findet keine Verstöße gegen WCAG 2.1 AA; das gilt für jedes Theme, auch für Kontraste                                                                                                                                                                                                                                                                                                          | automatisiert (Browser)                                                                |
| AK-8  | Musterseite und Pilotseiten erreichen mobil in Performance, Barrierefreiheit und Best Practices mindestens 90. SEO wird an der Fassung ohne Suchmaschinen-Sperre gemessen und erreicht ebenfalls 90                                                                                                                                                                                                                                                                               | automatisiert (Messung)                                                                |
| AK-9  | Die Seiten setzen keine Cookies, speichern nichts im Browser und laden nichts von fremden Servern                                                                                                                                                                                                                                                                                                                                                                                 | automatisiert (Browser)                                                                |
| AK-10 | Eine Kundenseite nutzt eine festgelegte Fassung des Kits. Eine neue Fassung ändert sie erst, wenn der Inhaber sie dort übernimmt                                                                                                                                                                                                                                                                                                                                                  | automatisiert                                                                          |
| AK-11 | Pilotseite A besteht aus Bauteilen des Kits, eigenen Inhalten und eigenem Theme. Sie enthält keine Kopie eines Bauteils                                                                                                                                                                                                                                                                                                                                                           | Review                                                                                 |
| AK-12 | Auf Pilotseite A öffnen die Kontaktlinks Telefon, Mail und Profil mit den richtigen Angaben                                                                                                                                                                                                                                                                                                                                                                                       | automatisiert (Browser)                                                                |
| AK-13 | Pilotseite B nutzt das Kit. Inhalte, Links und Reihenfolge sind unverändert, sichtbare Abweichungen hat der Inhaber bestätigt                                                                                                                                                                                                                                                                                                                                                     | automatisiert (Inhaltsvergleich) + manuell (Bilder)                                    |
| AK-14 | Jede Kundenseite ist für Suchmaschinen gesperrt, bis Inhaber und Kunde sie freigegeben haben                                                                                                                                                                                                                                                                                                                                                                                      | automatisiert + manuell (Freigabe im privaten Repo)                                    |
| AK-15 | Eine Anleitung beschreibt, wie eine neue Kundenseite entsteht. Eine Sitzung ohne Vorwissen baut damit eine Seite mit mindestens drei Bauteilen und eigenem Theme, ohne das Kit zu ändern                                                                                                                                                                                                                                                                                          | manuell, protokolliert                                                                 |
| AK-16 | Kit und Pilotseiten verursachen in diesem Vorhaben keine zusätzlichen laufenden Kosten                                                                                                                                                                                                                                                                                                                                                                                            | Kostenübersicht                                                                        |
| AK-17 | Entwürfe von Kundenseiten sind unter einer Adresse von codeslage nur nach Anmeldung sichtbar. Ohne Anmeldung ist kein Inhalt abrufbar, auch keine Bilder. Ein Kunde sieht nur seinen eigenen Entwurf, und der Inhaber kann den Zugang einzeln entziehen                                                                                                                                                                                                                           | automatisiert (Abruf ohne Anmeldung) + manuell (zwei Zugänge)                          |
| AK-18 | Jeder Kunde wählt „mit“ oder „ohne Cloud-KI“; ohne dokumentierte Wahl gilt „ohne“. Mit Cloud-KI: Sie verarbeitet nur Inhalte, die öffentlich sind oder die der Kunde zur Veröffentlichung freigegeben hat. Ohne Cloud-KI: Kundeninhalte werden nur von Hand oder lokal eingesetzt, und die Seite entsteht trotzdem vollständig aus dem Kit. Entwürfe ohne Freigabe, Anfragen und Daten der Endkunden bleiben immer lokal, Fotos und Zitate Dritter brauchen auch deren Zustimmung | automatisiert (Einsetzen ohne Cloud-KI) + manuell (Wahl und Freigabe im privaten Repo) |

## Annahmen

- **A1:** Der Inhaber hat am 2026-12-27 entschieden: Das Kit liegt öffentlich in `werkstatt`, Kundenseiten liegen in privaten Repos. Die technische Grundlage ist dieselbe wie bei der Webseite (ADR 0014).
- **A2:** Alle Seiten sind einsprachig deutsch. Anrede und Ton bestimmt die Kundenseite.
- **A3:** `02-architektur.md` sieht bisher ein allgemeines Paket für gemeinsame Oberflächen vor. Das Site-Kit deckt nur Webseiten ab; der Plan klärt das Verhältnis und passt die Architektur an.
- **A4:** Pflichttexte werden nur eingebunden. Für ihren Inhalt sind Kunde und Inhaber verantwortlich.
- **A5:** Die Pilotseiten entstehen ohne Rechnung, weil keine Tätigkeit angemeldet ist (`01-vision.md`).

## Constitution-Check

| Artikel                    | Bewertung | Anmerkung                                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I Spec zuerst              | ✅        | Spec vor Plan und Code                                                                                                                                                                                                                                                                                                                                                                   |
| II Tests beweisen die Spec | ✅        | jedes AK mit Nachweis                                                                                                                                                                                                                                                                                                                                                                    |
| III Kleine Schritte        | ✅        | erst Pilotseite A, dann B                                                                                                                                                                                                                                                                                                                                                                |
| IV Fragen statt raten      | ✅        | offene Fragen unten                                                                                                                                                                                                                                                                                                                                                                      |
| VII Sicher als Standard    | ✅        | Inhalte werden geprüft (AK-4), keine fremden Dienste (AK-9)                                                                                                                                                                                                                                                                                                                              |
| VIII Datenschutz & EU      | ✅        | Kit nur mit erfundenen Inhalten; Cloud-KI sieht nur öffentliche oder freigegebene Kundeninhalte und nur, wenn der Kunde es wählt (AK-18, Frage 1). Die Verarbeitung außerhalb der EU deckt die Ausnahme in Artikel VIII ab, Löschfrist in `docs/dsgvo.md`. Vorschau mit echten Inhalten nur geschützt (AK-17); Dienstleister und Löschfrist der Zugänge kommen vorher in `docs/dsgvo.md` |
| IX Mensch im Loop          | ✅        | Sperre bis zur Freigabe durch Inhaber und Kunde (AK-14)                                                                                                                                                                                                                                                                                                                                  |
| XI Einfach vor vollständig | ✅        | nur Bauteile, die Pilotseite A oder B braucht                                                                                                                                                                                                                                                                                                                                            |
| XII Offen dokumentieren    | ✅        | Kit und Anleitung öffentlich, Kundendaten privat                                                                                                                                                                                                                                                                                                                                         |
| XIII Wiederverwendbar      | ✅        | Kern des Vorhabens (AK-2, AK-3, AK-13, AK-15)                                                                                                                                                                                                                                                                                                                                            |
| XIV Messen statt schätzen  | ✅        | `zeiten.md`                                                                                                                                                                                                                                                                                                                                                                              |
| XV Kein unnötiger Code     | ✅        | keine Kopien von Bauteilen (AK-11)                                                                                                                                                                                                                                                                                                                                                       |

## Risiken

| Risiko                                                        | Gegenmaßnahme                                             |
| ------------------------------------------------------------- | --------------------------------------------------------- |
| Kundendaten gelangen ins öffentliche Repo                     | erfundene Inhalte im Kit, Öffentlich-Scan, Review (AK-2)  |
| Bauteile passen nur zu Pilotseite A                           | Umstellung von Pilotseite B als Gegenprobe (AK-13)        |
| Das Kit wächst durch Sonderwünsche                            | Neues kommt erst ins Kit, wenn eine Kundenseite es nutzt  |
| Eine Änderung am Kit beschädigt bestehende Seiten             | feste Fassung je Kundenseite (AK-10)                      |
| Kunden liefern Texte, Fotos oder Bildrechte nicht rechtzeitig | Kit wird mit erfundenen Inhalten fertig, unabhängig davon |

## Vorschläge aus früheren Retros

Geprüft am 2026-12-27: `04-fundament` und `06-webseite`. Alle mit „ja“ entschiedenen Vorschläge sind umgesetzt, keiner ist überfällig.

## Offene Fragen

| #   | Frage                                                                                                         | Blockiert? | Vorschlag                                                                                                                                  | Antwort                                                                                                                                                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Wie arbeiten wir mit Kundendaten, solange für die Cloud-KI kein AVV besteht?                                  | nein       | Cloud-KI baut nur mit erfundenen Inhalten. Echte Namen, Kontaktdaten, Texte und Fotos setzt der Inhaber selbst oder ein lokales Modell ein | 2026-12-27: Das Kit entsteht anonymisiert. Öffentliche Texte sind vorerst ausdrücklich vom AVV ausgenommen (AK-18), auch mit personenbezogenen Angaben; der Kunde kann den Weg ohne Cloud-KI wählen. Kommt ein AVV, regelt er beide Wege |
| 2   | Gehört der Livegang von Pilotseite A mit Domain und Hosting dazu?                                             | nein       | nein; das Vorhaben endet mit einer Vorschau zur Freigabe, der Livegang folgt als eigener Schritt                                           | 2026-12-27: wie vorgeschlagen; Livegang immer erst nach Freigabe, das gilt für jede Kundenseite. Dazu gewünscht: geschützte Vorschau (AK-17)                                                                                             |
| 3   | Gehört die Umstellung von Pilotseite B dazu?                                                                  | nein       | ja, als Nachweis der Wiederverwendbarkeit                                                                                                  | 2026-12-27: ja, Pilotseite B wartet auf das Kit                                                                                                                                                                                          |
| 4   | Welche Inhalte fehlen für Pilotseite A (Logo- und Fotodateien, Bildrechte, Anschrift, Liefergebiet, Vorlauf)? | nein       | vor dem Einsetzen der echten Inhalte klären, dokumentiert im privaten Repo                                                                 |                                                                                                                                                                                                                                          |

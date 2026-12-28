# 12 – Galerie-Verwaltung für Kundenseiten: Spec

> Status: **Freigegeben** am 2026-12-28 vom Inhaber im Chat, samt Antworten auf die offenen Fragen; Plan und Bau nach dem Livegang von Pilotseite A
> Stand: 2026-12-28
> Bezug: `CONSTITUTION.md` (v1.5.0), `11-site-kit`, `02-architektur.md`, `docs/dsgvo.md`
> SDD-Stufe: 1 Specify

<!-- Nur WAS und WARUM. Keine Technik – die gehört in plan.md. Dieses Repo ist öffentlich: keine Kundennamen, keine Kontaktdaten. -->

## Ziel

Wer eine Webseite aus dem Site-Kit hat, soll die Bilder seiner Galerie selbst pflegen können: vom Handy, ohne Technikwissen und ohne den Inhaber. Heute schickt der Kunde Fotos, und der Inhaber tauscht sie von Hand aus.

Die Verwaltung wird einmal gebaut und ist danach für jede Kundenseite mit Galerie nutzbar. Sie spart Zeit bei jeder Änderung und ist ein Argument beim Verkauf.

## Begriffe

- **Kunde:** die Person, der die Webseite gehört und die ihre Galerie pflegt.
- **Verwaltung:** der geschützte Bereich, in dem der Kunde seine Galerie bearbeitet.
- **Entwurf:** Änderungen, die der Kunde schon sieht, Besucher aber noch nicht.

## Umfang

- Bilder hochladen, auch mehrere auf einmal
- Beschreibung und optional eine Bildunterschrift je Bild
- Reihenfolge ändern
- Raster wählen: 2, 3 oder 4 Bilder nebeneinander; am Handy passt es sich selbst an
- Bilder löschen und wiederherstellen
- Vorschau ansehen und veröffentlichen

## Nicht im Umfang

- Texte, Preise, Seiten oder das Aussehen der Webseite bearbeiten
- mehrere Galerien je Webseite, Alben, Videos
- Bildbearbeitung über den Zuschnitt hinaus (Filter, Helligkeit)
- mehrere Personen mit unterschiedlichen Rechten je Webseite
- automatische Übernahme von Bildern aus sozialen Netzwerken
- KI-Funktionen, z. B. automatische Beschreibungen

## User Stories / Anforderungen

- Als **Kunde** möchte ich ein neues Foto direkt vom Handy in meine Galerie bringen, damit Besucher aktuelle Arbeiten sehen.
- Als **Kunde** möchte ich die schönsten Bilder nach vorn ziehen und das Raster wählen, damit die Galerie nach mir aussieht.
- Als **Kunde** möchte ich vorher sehen, wie es aussieht, und einen Fehler rückgängig machen können, damit ich nichts kaputt mache.
- Als **Besucher** möchte ich eine schnelle Seite ohne Cookies, auch wenn der Kunde große Fotos hochlädt.
- Als **Inhaber** möchte ich die Verwaltung bei einer weiteren Kundenseite nur einschalten, statt sie neu zu bauen.
- Als **Inhaber** möchte ich einen Zugang jederzeit entziehen können.

## Akzeptanzkriterien

| ID    | Kriterium                                                                                                                                                                                                                                                        | Nachweis (Testart)                                     |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| AK-1  | Nur wer vom Inhaber freigeschaltet ist, kommt in die Verwaltung. Die Anmeldung läuft ohne Passwort über einen Code per Mail. Ein Entzug wirkt spätestens nach einer Minute, auch bei laufender Sitzung                                                           | automatisiert + manuell (Test-Zugang)                  |
| AK-2  | Ein Kunde sieht und ändert nur seine eigene Galerie, auch bei direktem Aufruf fremder Adressen                                                                                                                                                                   | automatisiert (zwei erfundene Kunden)                  |
| AK-3  | Der Kunde lädt am Handy ein oder mehrere Fotos hoch, auch in den üblichen Formaten von iPhone und Android. Jeder Upload zeigt Fortschritt, Erfolg oder einen verständlichen Grund, warum er scheitert                                                            | automatisiert (Browser) + manuell (iPhone und Android) |
| AK-4  | Angenommen werden nur echte Bilder bis zu einer festen Größe und Anzahl. Umbenannte oder beschädigte Dateien werden abgelehnt, die vorhandene Galerie bleibt unverändert                                                                                         | automatisiert                                          |
| AK-5  | Kein veröffentlichtes Bild enthält Aufnahmeort, Gerät oder andere verborgene Angaben. Auch das Original ist nicht öffentlich abrufbar                                                                                                                            | automatisiert                                          |
| AK-6  | Ohne Beschreibung lässt sich ein Bild nicht veröffentlichen. Die Verwaltung erklärt in einem Satz, wofür sie da ist                                                                                                                                              | automatisiert (Browser)                                |
| AK-7  | Die Reihenfolge lässt sich durch Ziehen und ebenso über Knöpfe und Tastatur ändern                                                                                                                                                                               | automatisiert (Browser)                                |
| AK-8  | Der Kunde wählt 2, 3 oder 4 Bilder nebeneinander. Am Handy zeigt die Galerie höchstens 2 nebeneinander, nichts läuft über den Rand                                                                                                                               | automatisiert (Browser, zwei Größen)                   |
| AK-9  | Der Kunde bestimmt je Bild, welcher Ausschnitt in der Galerie zu sehen ist, damit bei Hochformat nichts Wichtiges fehlt                                                                                                                                          | automatisiert (Browser)                                |
| AK-10 | Änderungen sind zuerst ein Entwurf. Besucher sehen sie erst nach „Veröffentlichen“, dann spätestens nach 2 Minuten. Der Entwurf zeigt dasselbe Bild wie später die Webseite                                                                                      | automatisiert                                          |
| AK-11 | Gelöschte Bilder verschwinden mit dem nächsten Veröffentlichen von der Webseite und auch unter ihrer direkten Adresse. Sie lassen sich 30 Tage wiederherstellen, danach sind sie endgültig gelöscht. „Sofort endgültig löschen“ gibt es ebenfalls, mit Rückfrage | automatisiert                                          |
| AK-12 | Fällt die Verwaltung aus oder bricht ein Veröffentlichen ab, zeigt die Webseite weiter den letzten vollständigen Stand. Der Kunde sieht eine Meldung, der Inhaber wird benachrichtigt                                                                            | automatisiert (erzwungener Fehler)                     |
| AK-13 | Die öffentliche Seite bleibt wie in Vorhaben 11: keine Cookies, kein Tracking, keine fremden Server, mobil mindestens 90 in allen vier Lighthouse-Werten, auch mit der größten erlaubten Galerie                                                                 | automatisiert                                          |
| AK-14 | Die Verwaltung ist am Handy ab 375 px und per Tastatur bedienbar und besteht die automatische Prüfung nach WCAG 2.1 AA                                                                                                                                           | automatisiert (Browser)                                |
| AK-15 | Bei einer zweiten Kundenseite wird die Verwaltung nur durch Einstellungen eingeschaltet, ohne neuen Programmcode. Eine Anleitung beschreibt das; Ziel ist unter 30 Minuten                                                                                       | manuell, protokolliert                                 |
| AK-16 | Bilder und Einstellungen einer Galerie lassen sich vollständig sichern und zurückspielen, auch zur Übergabe an den Kunden                                                                                                                                        | automatisiert + manuell (Rückspielen einmal geprobt)   |
| AK-17 | Vor dem ersten echten Kunden stehen Dienst, Ort, AVV, Grundlage und Löschfristen in `docs/dsgvo.md`. Endet der Auftrag, sind Bilder und Zugang spätestens nach 30 Tagen gelöscht                                                                                 | Review + manuell                                       |
| AK-18 | Für die beiden Pilotseiten entstehen keine zusätzlichen laufenden Kosten. Grenzen für Größe, Anzahl und Aufrufe verhindern, dass sie unbemerkt entstehen                                                                                                         | Kostenübersicht + automatisiert (Grenzen)              |

## Annahmen

- **A1:** Der Kunde veröffentlicht selbst und ist für seine Bilder verantwortlich, auch für Bildrechte und abgebildete Personen. Die Verwaltung weist beim Hochladen kurz darauf hin.
- **A2:** Richtwert für die Grenzen: 60 Bilder je Galerie, 20 MB je Datei. Der Plan prüft sie gegen Kosten und Ladezeit.
- **A3:** Die Verwaltung ist schlicht und einheitlich gestaltet, nicht im Aussehen der jeweiligen Kundenseite.
- **A4:** Texte der Verwaltung sind deutsch.

## Constitution-Check

| Artikel                    | Bewertung | Anmerkung                                                                                             |
| -------------------------- | --------- | ----------------------------------------------------------------------------------------------------- |
| I Spec zuerst              | ✅        | eigenes Vorhaben, nicht Teil von 11                                                                   |
| II Tests beweisen die Spec | ✅        | jedes AK mit Nachweis                                                                                 |
| V Zerstörerische Aktionen  | ✅        | Löschen mit Rückfrage und 30 Tagen Rückweg (AK-11)                                                    |
| VII Sicher als Standard    | ✅        | Anmeldung, getrennte Kunden, Prüfung jeder Datei (AK-1, AK-2, AK-4)                                   |
| VIII Datenschutz & EU      | ⚠️        | erstmals laufende Verarbeitung von Kundenbildern; nur mit AVV, Eintrag und Löschfristen (AK-5, AK-17) |
| IX Mensch im Loop          | ✅        | Kunde sieht den Entwurf und veröffentlicht selbst (AK-10), keine KI                                   |
| X Reproduzierbar           | ✅        | Sicherung mit geprobtem Rückspielen (AK-16)                                                           |
| XI Einfach vor vollständig | ✅        | nur die Galerie; alles Weitere ist ausgeschlossen                                                     |
| XIII Wiederverwendbar      | ✅        | Kern des Vorhabens (AK-15)                                                                            |
| XVI Fehler sind sichtbar   | ✅        | Meldung an Kunde und Inhaber (AK-12)                                                                  |

## Risiken

| Risiko                                                       | Gegenmaßnahme                                                            |
| ------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Kunde lädt Bilder mit fremden Personen oder ohne Rechte hoch | Hinweis beim Hochladen, Verantwortung in der Vereinbarung mit dem Kunden |
| Aus der Galerie wird ein Redaktionssystem                    | Ausschlüsse oben; Neues nur mit eigener Spec                             |
| Aufwand lohnt nicht, weil Kunden selten Bilder ändern        | Zeitpunkt nach dem Livegang von Pilotseite A (Frage 1)                   |
| Die Webseite hängt von der Verwaltung ab                     | letzter Stand bleibt sichtbar (AK-12)                                    |

## Vorschläge aus früheren Retros

Geprüft am 2026-12-28: `04-fundament` und `06-webseite`. Kein offener oder überfälliger Vorschlag.

## Offene Fragen

| #   | Frage                                                                       | Blockiert? | Vorschlag                                                                                                                   | Antwort                       |
| --- | --------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| 1   | Wann wird gebaut?                                                           | ja         | Spec jetzt freigeben, Bau nach dem Livegang von Pilotseite A. Dann zeigt sich, was der Kunde wirklich braucht               | 2026-12-28: wie vorgeschlagen |
| 2   | Veröffentlicht der Kunde ohne Freigabe durch den Inhaber?                   | ja         | ja, es ist seine Seite; der Inhaber kann einen früheren Stand zurückholen                                                   | 2026-12-28: wie vorgeschlagen |
| 3   | Wie weit darf das Raster gehen?                                             | nein       | 2, 3 oder 4 nebeneinander, die Zahl der Reihen ergibt sich aus den Bildern. Ein festes 3×3 würde das zehnte Bild verstecken | 2026-12-28: wie vorgeschlagen |
| 4   | Soll die Verwaltung bei neuen Kunden immer dabei sein oder einzeln buchbar? | nein       | einzeln einschaltbar; Preis und Paket später                                                                                | 2026-12-28: wie vorgeschlagen |

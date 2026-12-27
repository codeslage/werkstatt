# Change: Freigegebene Kundeninhalte und Cloud-KI

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-27
> Bezug: `CONSTITUTION.md` (v1.3.0, Artikel VIII), `docs/prozess/aenderungsklassen.md`, `docs/dsgvo.md`, `claude-config/modelle.md`
> Notfall: nein

**Einstufung K:** Berührt personenbezogene Daten, damit mindestens K. Neue AKs gibt es nicht.

## Ziel

Bisher durfte Cloud-KI Kundendaten nur mit AVV verarbeiten. Für Texte, die ohnehin auf einer öffentlichen Webseite stehen oder stehen werden, ist das strenger als nötig. Der Inhaber nimmt sie vorläufig aus, bis ein AVV die Frage regelt. Wer keine Cloud-KI möchte, wählt den Weg „ohne Cloud-KI“; er gilt auch, solange keine Wahl dokumentiert ist.

## Änderung

| Datei                      | Änderung                                                                                                  |
| -------------------------- | --------------------------------------------------------------------------------------------------------- |
| `CONSTITUTION.md`          | 1.3.0 (MINOR): Ausnahme in Artikel VIII für öffentliche und freigegebene Inhalte, wenn der Kunde zustimmt |
| `claude-config/modelle.md` | Regel „Daten Dritter“: vorläufige Ausnahme und ihre Grenzen                                               |
| `docs/dsgvo.md`            | dieselbe Ausnahme bei der AVV-Regel, nur für Anthropic und OpenAI                                         |

**Geltungsbereich:** Artikel VIII nennt den Grundsatz, im vom Inhaber freigegebenen Wortlaut bewusst ohne Dienst oder Seitentyp. Er allein erlaubt noch keinen Dienstleister: Jeder braucht weiterhin einen Eintrag in `docs/dsgvo.md` und einen AVV. Vom AVV ausgenommen sind vorläufig nur Claude Pro und ChatGPT Plus für die zwei unbezahlten Pilot-Webseiten, unter den Bedingungen in `docs/dsgvo.md`.

**Akzeptiertes Risiko:** Die Zustimmung des Kunden ersetzt den AVV nach Art. 28 DSGVO nicht. Diese Lücke ist bekannt und nicht behoben. Der Inhaber akzeptiert sie vorläufig, solange nur mit den Abos gearbeitet wird, und gibt den Merge trotz dieses Befunds frei.

**Laufende Vorhaben** (`governance.md`, MINOR): Die Ausnahme erweitert nur Erlaubtes. Bestehende Specs bleiben gültig; `11-site-kit` (#141) übernimmt sie mit AK-18.

## Risiko & Rückweg

- Mit Anthropic und OpenAI besteht kein AVV (siehe „Akzeptiertes Risiko“). Einschätzung, keine Rechtsberatung.
- Nicht freigegebene Inhalte könnten versehentlich bei Cloud-KI landen. Deshalb muss die Freigabe vorher schriftlich vorliegen.
- Rückweg: Revert, dann gilt wieder die strenge Regel.

## Nachweis

| Prüfung                                   | Testart               | Ergebnis     |
| ----------------------------------------- | --------------------- | ------------ |
| Rechtschreibung, Formatierung, Spec-Check | automatisiert (lokal) | ✅           |
| Beide Dateien nennen dieselben Grenzen    | manuell (Review)      | siehe Review |

## Modell und Arbeitszeit

Ausführendes Modell Claude Opus 5.6, Ausweichmodell Claude Sonnet 5.5 (deutsche Texte laut `modelle.md`).

| Was                   | Modell          | Start | Ende  | Dauer |
| --------------------- | --------------- | ----- | ----- | ----- |
| Change                | Claude Opus 5.6 | 12:26 | 12:26 | 0:01  |
| Zwei Wege, Löschfrist | Claude Opus 5.6 | 14:21 | 14:21 | 0:01  |

## Constitution-Kurzcheck

| Artikel               | Bewertung | Anmerkung                                                                                                                 |
| --------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------- |
| VIII Datenschutz & EU | ⚠️        | Ausnahme im Artikel ergänzt (1.3.0), Zweck und Löschfrist in `dsgvo.md`; der fehlende AVV ist ein akzeptiertes Restrisiko |
| IX Mensch im Loop     | ✅        | Freigabe durch den Kunden vor der Verarbeitung                                                                            |

## Review

Geprüft hat GPT-6.2 Sol über Codex in frischem Kontext, Head `24cfa5c`, ❌ blockiert. Befunde gekürzt:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:21` · Freigegebene Inhalte können Namen enthalten und gingen an Anbieter in den USA, entgegen der EU-Vorgabe aus Artikel VIII; eine Löschfrist fehlt → auf Inhalte ohne personenbezogene Daten begrenzen oder Artikel VIII vorher erfüllen.
  Umsetzung: ✅ Entscheidung des Inhabers vom 2026-12-27: Verarbeitung ist erlaubt, der Kunde wählt aber zwischen zwei Wegen. Löschfrist ergänzt, die Verarbeitung in den USA erlaubt jetzt Artikel VIII (siehe Nachprüfung).
- 🔴 GPT-6.2 Sol · `claude-config/modelle.md:20` · Geltungsbereich weiter als in `dsgvo.md` (alle Inhalte statt Kundenseiten, Anbieter nicht genannt) → angleichen.
  Umsetzung: ✅ beide nennen Kundenseiten und dieselben zwei Anbieter.
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:13` · Übersicht der Dienstleister widerspricht der Ausnahme → Zeilen anpassen.
  Umsetzung: ✅ beide Zeilen verweisen auf die Ausnahme.

Checkliste 1–12: 1 🔴 · 2 🔴 · 3 🔴 · 4 – · 5 ✅ · 6 🔴 · 7 – · 8 – · 9 – · 10 – · 11 – · 12 🔴.

Nachprüfung durch Sol auf `8b61628`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:21` · Eine dokumentierte Risikoübernahme hebt die EU-Vorgabe aus Artikel VIII nicht auf → personenbezogene Inhalte ausnehmen oder Artikel VIII über den Governance-Prozess ändern.
  Umsetzung: ✅ Artikel VIII geändert (Constitution 1.3.0), vom Inhaber am 2026-12-27 im Chat freigegeben.
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:21` · Kundenwahl und Löschfrist fehlen → beides voraussetzen.
  Umsetzung: ✅ ergänzt, lag beim Review noch nicht im geprüften Commit.

Zweite Nachprüfung durch Sol auf `5c90768`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `CONSTITUTION.md:45` · Die Ausnahme gilt dem Wortlaut nach auch für andere Dienste und Inhalte als Cloud-KI bei Kundenseiten → Geltungsbereich begrenzen.
  Entscheidung: Wortlaut bleibt, so vom Inhaber freigegeben. Die Change-Seite beschreibt jetzt den Geltungsbereich beider Ebenen; andere Dienste brauchen weiterhin Eintrag und AVV.
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:23` · Der Zweck der Verarbeitung fehlt → auf die Arbeit an der jeweiligen Kundenseite begrenzen.
  Umsetzung: ✅ in `dsgvo.md` und `modelle.md` ergänzt.

Dritte Nachprüfung durch Sol auf `468dbd2`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `claude-config/modelle.md:20` · Ausdrücklich gewähltes „ohne Cloud-KI“ fehlt, mit AVV wäre Cloud-KI dann doch lesbar → gewählt und nicht dokumentiert gleich behandeln.
  Umsetzung: ✅ in beiden Dateien.
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:26` · Löschfrist mit zwei möglichen Startpunkten → eindeutig festlegen, auch für Sitzungen nach dem Livegang.
  Umsetzung: ✅ drei Fälle festgelegt.

Vierte Nachprüfung durch Sol auf `64015ff`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:26` · Löschfrist mehrdeutig für Sitzungen, die über den Livegang hinweg laufen → Startpunkt festlegen.
  Umsetzung: ✅ der Beginn der Sitzung bestimmt, welcher Fall gilt.
- 🟡 GPT-6.2 Sol · `CHANGELOG.md:75` · „und“ statt „oder“ → an Artikel VIII angleichen. Umsetzung: ✅

Fünfte Nachprüfung durch Sol auf `fff6d5c`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:26` · Getrennt gespeicherte Dateien beim Anbieter haben keine Löschfrist → in die Frist aufnehmen.
  Umsetzung: ✅ Dateien, Projekte, Merkfunktionen und lokale Protokolle ergänzt.
- 🟡 GPT-6.2 Sol · Change-Seite · Nachtrag „kürzere Frist“ passt nicht zur Regel → angleichen. Umsetzung: ✅

Sechste Nachprüfung durch Sol auf `e9daab4`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:26` · Aufbewahrung bei Anthropic falsch beschrieben: Chats bleiben bis zur Löschung, danach bis zu 30 Tage im System → Auslösen und Aufbewahrung danach für beide Anbieter trennen.
  Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:26` · Sitzung, die genau beim Livegang beginnt, ist nicht erfasst → „ab dem Livegang“. Umsetzung: ✅

Siebte Nachprüfung durch Sol auf `f52288f`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:26` · Bei pausierten Projekten fehlt ein spätester Löschtermin → absolute Höchstfrist. Umsetzung: ✅ 6 Monate ab Beginn der Sitzung.
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:26` · Gelöschte Dateien können im Papierkorb liegen bleiben → endgültig löschen. Umsetzung: ✅

Achte Nachprüfung durch Sol auf `a9f979c`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:23` · Ausnahme erfasst auch sensible Daten, z. B. eine Diagnose im Erfahrungsbericht → ausnehmen. Umsetzung: ✅ in beiden Regeln.
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:26` · Bewertungen und Fehlerberichte kann der Anbieter bis zu fünf Jahre speichern → ausschließen. Umsetzung: ✅

Neunte Nachprüfung durch Sol auf `a708bee`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:23` · Verarbeitet der KI-Anbieter personenbezogene Daten im Auftrag, verlangt Art. 28 Abs. 3 DSGVO einen Vertrag; Veröffentlichung und Kundenwahl ersetzen ihn nicht → auf Inhalte ohne personenbezogene Daten begrenzen oder Vertrag voraussetzen.
  Entscheidung des Inhabers vom 2026-12-27: **Risiko akzeptiert, nicht behoben.** Dafür enger gefasst: nur zwei unbezahlte Pilot-Webseiten, Platzhalter als Normalfall, sonst nur Angaben des Kunden über sich selbst mit schriftlicher Zustimmung.
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:26` · Merkfunktionen könnten Daten in Sitzungen anderer Kunden tragen → vorab ausschalten. Umsetzung: ✅

Zehnte Nachprüfung durch Sol auf `0f25c97`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:21` · Ausnahme gilt für jede Kundenseite → auf die zwei Pilot-Webseiten und eigene Angaben des Kunden begrenzen. Umsetzung: ✅ lag beim Review noch nicht im geprüften Commit.
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:23` · Fehlender AVV nach Art. 28 Abs. 3 DSGVO bleibt auch bei engerer Regel eine Lücke. Entscheidung des Inhabers: Risiko akzeptiert, nicht behoben (siehe „Akzeptiertes Risiko“).

Elfte Nachprüfung durch Sol auf `ee3fa69`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:24` · Fehlender AVV nach Art. 28 Abs. 3 DSGVO. Entscheidung des Inhabers: Risiko akzeptiert, nicht behoben (siehe „Akzeptiertes Risiko“).
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:28` · Grenzfall „ab dem Livegang“ und Ende der Nutzung fehlen → ergänzen. Umsetzung: ✅
- 🟡 GPT-6.2 Sol · `claude-config/modelle.md:20` · „freigegeben“ ist mehrdeutig → Wortlaut angleichen. Umsetzung: ✅

Zwölfte Nachprüfung durch Sol auf `20212bd`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:24` · Fehlender AVV nach Art. 28 Abs. 3 DSGVO. Entscheidung des Inhabers: Risiko akzeptiert, nicht behoben (siehe „Akzeptiertes Risiko“).
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:25` · Löschfrist für den Nachweis der Zustimmung fehlt → festlegen. Umsetzung: ✅

Dreizehnte Nachprüfung durch Sol auf `888a489`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:24` · Fehlender AVV nach Art. 28 Abs. 3 DSGVO. Entscheidung des Inhabers: Risiko akzeptiert, nicht behoben (siehe „Akzeptiertes Risiko“).
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:25` · Vermerk über die Zustimmung bliebe in der Git-Historie → Ablage mit wirksamer Löschung. Umsetzung: ✅ nur noch lokal, eine gemeinsame Frist.

Vierzehnte Nachprüfung durch Sol auf `f7a67de`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:24` · Fehlender AVV nach Art. 28 Abs. 3 DSGVO. Entscheidung des Inhabers: Risiko akzeptiert, nicht behoben (siehe „Akzeptiertes Risiko“).
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:25` · Löschfrist fehlt, wenn kein Auftrag zustande kommt → ergänzen. Umsetzung: ✅

Fünfzehnte Nachprüfung durch Sol auf `01a9a53`, ❌ blockiert nur noch wegen des akzeptierten Risikos:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:24` · Fehlender AVV nach Art. 28 Abs. 3 DSGVO. Entscheidung des Inhabers: Risiko akzeptiert, nicht behoben (siehe „Akzeptiertes Risiko“).
- 🟡 GPT-6.2 Sol · `claude-config/modelle.md:20` · Ende der Ausnahme fehlt in der Kurzregel → nennen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 6 🔴 · 12 🟡 · 4 – · 7 – · 8 – · 9 – · 10 – · 11 –

Sechzehnte Nachprüfung durch Sol auf `3a1ccbf`, ❌ blockiert:

- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:24` · Fehlender AVV nach Art. 28 Abs. 3 DSGVO. Entscheidung des Inhabers: Risiko akzeptiert, nicht behoben (siehe „Akzeptiertes Risiko“).
- 🔴 GPT-6.2 Sol · `docs/dsgvo.md:19` · Kundenwahl gilt nur innerhalb der Ausnahme → allgemein verankern. Umsetzung: ✅ in beiden Dateien.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-27 (Chat: öffentliche Texte sind vorerst eine ausdrückliche Ausnahme vom AVV; Verarbeitung auch mit personenbezogenen Angaben, dazu zwei Wege für Kunden; Wortlaut für Artikel VIII und Löschfrist von 30 Tagen freigegeben; Risiko ohne AVV akzeptiert, solange nur mit den Abos gearbeitet wird)

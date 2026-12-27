# Review PR #141 (Spec)

## Review #141, `bdac6f0` · ❌ blockiert

Befunde gekürzt:

- 🔴 GPT-6.2 Sol · `spec.md:85` · AK-18 erlaubt Cloud-KI freigegebene Kundeninhalte, `docs/dsgvo.md` verlangt vorher einen AVV → AK-18 und Frage 1 an die Datenschutzregel angleichen.
  Umsetzung: ✅ Der Inhaber hat am 2026-12-27 entschieden: Verarbeitung ist erlaubt, der Kunde wählt zwischen zwei Wegen. AK-18 angepasst. Die Datenschutzregel ändert der Change `2026-12-27-ki-freigegebene-inhalte` (#142); er wird vor diesem PR gemergt.
- 🔴 GPT-6.2 Sol · `spec.md:47` · „Login“ ist ausgeschlossen, AK-17 verlangt eine Anmeldung → Ausschluss auf die öffentliche Kundenseite begrenzen, Zugangsschutz in den Umfang aufnehmen.
  Umsetzung: ✅ beides ergänzt.

Checkliste 1–12: 1 ✅ · 2 🔴 · 3 ✅ (Stufe 1) · 4 ✅ · 5 🔴 · 6 🔴 · 7 ✅ · 8 – · 9 – · 10 – · 11 ✅ · 12 🔴

## Nachprüfung #141, `569de2e` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:87` · AK-18 erlaubt personenbezogene Daten in den USA, Artikel VIII verlangt weiterhin die EU → personenbezogene Inhalte lokal halten oder Artikel VIII vorher erfüllen.
  Umsetzung: ✅ Artikel VIII geändert (Constitution 1.3.0 in #142), vom Inhaber am 2026-12-27 im Chat freigegeben.

Checkliste 1–12: 1 ✅ · 2 🔴 · 3 ✅ (Stufe 1) · 4 ✅ · 5 ✅ · 6 🔴 · 7 ✅ · 8 – · 9 – · 10 – · 11 – · 12 🔴

## Zweite Nachprüfung #141, `61b6cab` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:86` · Ein angemeldeter Kunde könnte KI-Texte sehen, bevor ein Mensch sie freigegeben hat (Artikel IX) → Freigabe in AK-17 festschreiben.
  Umsetzung: ✅ in AK-17 samt Nachweis ergänzt.

Checkliste 1–12: ✅ außer 7 🔴 · 8 – · 9 – · 10 –

## Dritte Nachprüfung #141, `8887522` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:87` · Nachweis zu AK-18 ohne Trainingsverzicht und Löschung → ergänzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:107` · Kostenlimit und Protokoll nach Artikel IX fehlen für den Cloud-KI-Weg → aufnehmen. Umsetzung: ✅ in AK-18.
- 🔴 GPT-6.2 Sol · `spec.md:86` · Entzug bei laufender Sitzung ist nicht im Nachweis → ergänzen. Umsetzung: ✅ in AK-17.

Checkliste 1–12: ✅ außer 3 🔴 · 6 🔴 · 7 🔴 · 12 🔴 · 8 – · 9 – · 10 – · 11 –

## Vierte Nachprüfung #141, `4362b0a` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:76` · AK-7 verlangt Tastaturbedienung, der Nachweis nennt keinen Tastaturtest → ergänzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:87` · Protokollpflicht nur für Aufrufe mit Kundeninhalten → auf alle KI-Aufrufe im Vorhaben ausweiten. Umsetzung: ✅ je Sitzung.

Checkliste 1–12: ✅ außer 3 🔴 · 7 🔴 · 8 – · 9 – · 10 – · 11 –

## Fünfte Nachprüfung #141, `4362b0a` mit #142 `a9f979c` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:87` · AK-18 lässt jeden Anbieter zu, die Ausnahme gilt nur für zwei → auf die Ausnahme begrenzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:87` · Protokoll nur für Kundeninhalte (wie oben). Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:78` · AK-9 verbietet Cookies, die Anmeldung nach AK-17 braucht eines → Geltungsbereich festlegen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 6 🔴 · 7 🔴 · 12 🔴 · 8 – · 9 – · 10 – · 11 –

## Sechste Nachprüfung #141, `3ef7a4e` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:86` · Trennung der Zugänge über direkte Adressen nicht im Nachweis → ergänzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:87` · Nachweis prüft das übermittelte Material nicht → ergänzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `zeiten.md:11` · Arbeitszeit der Nacharbeit fehlt → nachtragen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 3 🔴 · 12 🔴 · 8 – · 9 – · 10 – · 11 –

## Siebte Nachprüfung #141, `55c167d` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:87` · Nachweis zu AK-18 deckt nicht alle Auflagen der Ausnahme ab → vollständig prüfen. Umsetzung: ✅ Prüfliste mit jeder Bedingung.
- 🔴 GPT-6.2 Sol · `spec.md:86` · Direkter Bildabruf beim eigenen, nicht freigegebenen Stand fehlt → ergänzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:76` · Barrierefreiheit nicht je Theme geprüft → ergänzen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 3 🔴 · 6 🔴 · 12 🔴 · 8 – · 9 – · 10 – · 11 –

## Achte Nachprüfung #141, `b34e410` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:106` · Echte Inhalte im privaten Repo sind datenschutzrechtlich nicht geregelt → vor der ersten Verarbeitung festlegen. Umsetzung: ✅ bleiben lokal, bis Eintrag, AVV und Löschfrist stehen (AK-18).
- 🔴 GPT-6.2 Sol · `spec.md:86` · Nachweis prüft nur Seiten und Bilder → alle ausgelieferten Dateien. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:78` · Anmeldung selbst wird nicht auf Tracking geprüft → ergänzen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 12 🔴 · 8 – · 9 – · 10 – · 11 –

## Neunte Nachprüfung #141, `dbd0242` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:78` · Browser-Speicher der Anmeldung nicht im Nachweis → ergänzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:86` · Entzugstest nennt nur Seite und Bilder → alle Dateien. Umsetzung: ✅

Checkliste 1–12: ✅ außer 3 🔴 · 8 – · 9 – · 10 –

## Zehnte Nachprüfung #141, `ea2857f` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:106` · Löschfrist für Vorschauinhalte und alte Stände fehlt → festlegen und nachweisen. Umsetzung: ✅ in AK-17.
- 🔴 GPT-6.2 Sol · `spec.md:87` · Protokoll je Sitzung statt je KI-Aufruf → Aufrufe nachvollziehbar machen. Umsetzung: ✅ Sitzungsprotokoll plus dauerhafter Eintrag.

Checkliste 1–12: ✅ außer 3 🔴 · 6 🔴 · 7 🔴 · 12 🔴 · 8 – · 9 – · 10 – · 11 –

## Elfte Nachprüfung #141, `6125716` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:106` · EU-Vorgabe für Zugangsdaten und Vorschau fehlt → als Anforderung aufnehmen. Umsetzung: zunächst als Abweichung begründet, nach der zwölften Nachprüfung als Anforderung aufgenommen.
- 🔴 GPT-6.2 Sol · `spec.md:86` · Erfolgreicher Abruf vor dem Entzug fehlt als Gegenprobe → ergänzen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:87` · Sperre für Repos und CI wird nicht geprüft → Testfall aufnehmen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 3 🔴 · 6 🔴 · 8 – · 9 – · 10 – · 11 –

## Zwölfte Nachprüfung #141, `212d72a` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:106` · Begründete Abweichung für Anmeldedaten und Entwürfe außerhalb der EU reicht nicht → EU festschreiben oder Constitution vorher ändern. Umsetzung: ✅ EU als Anforderung in AK-17.

Checkliste 1–12: ✅ außer 6 🔴 · 12 🔴 · 8 – · 9 – · 10 – · 11 –

## Dreizehnte Nachprüfung #141, `01cafc1` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:86` · Ausweichfall sperrt nur echte Inhalte, nicht die Kundenzugänge → ausweiten und nachweisen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:78` · Tracking über den eigenen Server nicht im Nachweis → alle Anfragen prüfen. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 6 🔴 · 12 🔴 · 8 – · 9 – · 10 – · 11 –

## Vierzehnte Nachprüfung #141, `7b4e441` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:83` · AK-14 verlangt die Freigabe im privaten Repo, #142 nur lokal → angleichen. Umsetzung: ✅ nur lokal.
- 🔴 GPT-6.2 Sol · `spec.md:86` · Nachweis des Verarbeitungsorts greift erst beim ersten Zugang → vor Zugang und Upload. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 6 🔴 · 12 🔴 · 8 – · 9 – · 10 – · 11 –

## Fünfzehnte Nachprüfung #141, `f83a3d4` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:87` · Festpreis ohne Ausschluss kostenpflichtiger Zusatznutzung ist kein Kostenlimit → Obergrenze verlangen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:73` · Ungültige optionale Angaben sind nicht abgedeckt → AK-4 ausweiten. Umsetzung: ✅

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 4 🔴 · 7 🔴 · 8 – · 9 – · 10 –

## Sechzehnte Nachprüfung #141, `ecb2d77` · ❌ blockiert

- 🔴 GPT-6.2 Sol · `spec.md:78` · Trackingverbot gilt nur für die Vorschau → auch für die öffentliche Seite. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:86` · Freigabe je Kunde statt je Stand bliebe unentdeckt → beide Stände gleichzeitig prüfen. Umsetzung: ✅
- 🔴 GPT-6.2 Sol · `spec.md:87` · AVV für den Vorschaudienst fehlt im Nachweis → ergänzen. Umsetzung: ✅ in AK-17.

Checkliste 1–12: ✅ außer 2 🔴 · 3 🔴 · 5 🔴 · 6 🔴 · 7 🔴 · 12 🔴 · 8 – · 9 – · 10 –

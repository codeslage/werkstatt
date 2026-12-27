# Change: Dienstleister außerhalb der EU

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-27
> Bezug: `CONSTITUTION.md` (v1.4.0, Artikel VIII), `docs/prozess/governance.md`, `docs/dsgvo.md`, `specs/11-site-kit/spec.md` (AK-17)
> Notfall: nein

**Einstufung K:** Berührt personenbezogene Daten, damit mindestens K. AK-17 und AK-18 werden angepasst, neue AKs gibt es nicht.

## Ziel

Artikel VIII verlangte, dass personenbezogene Daten in der EU liegen. Mehrere erfasste Dienstleister verarbeiten sie aber auch in den USA, mit AVV und Grundlage für die Übermittlung, z. B. Cloudflare beim internen Docs-Portal. Die Regel wird an diese Praxis angepasst. Über seine eigenen Daten entscheidet der Inhaber selbst; das hält die bestehende Nutzung der KI-Abos und anderer Dienste ohne AVV fest. Mit der Änderung ist auch die geschützte Vorschau für Kundenseiten ohne eigenen Server möglich.

## Änderung

| Datei                       | Änderung                                                                                                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CONSTITUTION.md`           | 1.4.0 (MINOR): Dienstleister außerhalb der EU mit AVV, gültiger Grundlage und Eintrag erlaubt                                                               |
| `specs/11-site-kit/spec.md` | AK-17 und Constitution-Check an Artikel VIII angeglichen; AK-18 schließt personenbezogene Kundeninhalte in Repos und CI ganz aus, wie im freigegebenen Plan |
| `docs/dsgvo.md`             | Grundlage der Übermittlung bei Google Workspace ergänzt (EU-US Data Privacy Framework, wie in der Datenschutzerklärung der Webseite)                        |

**Nicht geändert:** Die Ausnahme für Claude Pro und ChatGPT Plus in `docs/dsgvo.md`. Sie stützt sich weiter auf die Ausnahme für freigegebene Inhalte in Artikel VIII.

**Zusammenspiel:** Der neue Satz ist eine zusätzliche Erlaubnis („auch außerhalb der EU“) neben dieser Ausnahme. Er schränkt sie nicht ein und hebt die AVV-Regel in `docs/dsgvo.md` nicht auf. Beispiel: Ein freigegebenes Kundenporträt darf an Claude Pro nur nach der Ausnahme in `docs/dsgvo.md` gehen, mit Zustimmung, nur für die zwei Pilotseiten und mit dem dort akzeptierten Restrisiko. Ohne diese Ausnahme bliebe es ohne AVV gesperrt.

**Laufende Vorhaben** (`governance.md`, MINOR): Die Änderung erweitert nur Erlaubtes. Bestehende Specs bleiben gültig, nur `11-site-kit` enthielt die strengere Vorgabe.

## Risiko & Rückweg

- Eine Grundlage für die Übermittlung kann wegfallen, z. B. das EU-US Data Privacy Framework. Dann ist sie nicht mehr gültig, und der Dienst darf nach dem Wortlaut nicht weiter genutzt werden.
- Rückweg: Revert. Danach bräuchte die Vorschau einen Dienst in der EU.

## Nachweis

| Prüfung                                                                                 | Testart               | Ergebnis                 |
| --------------------------------------------------------------------------------------- | --------------------- | ------------------------ |
| Rechtschreibung, Formatierung, Spec-Check                                               | automatisiert (lokal) | ✅                       |
| Constitution, Spec und Doku widersprechen sich nicht                                    | manuell (Review)      | siehe Review             |
| Fall „freigegebenes Kundenporträt, Dienstleister ohne AVV“ hat ein eindeutiges Ergebnis | manuell (Abgleich)    | ✅ siehe „Zusammenspiel“ |

## Modell und Arbeitszeit

Ausführendes Modell Claude Opus 5.6, Ausweichmodell Claude Sonnet 5.5 (deutsche Texte laut `modelle.md`).

| Was    | Modell          | Start | Ende  | Dauer |
| ------ | --------------- | ----- | ----- | ----- |
| Change | Claude Opus 5.6 | 17:34 | 17:35 | 0:01  |

## Constitution-Kurzcheck

| Artikel               | Bewertung | Anmerkung                                        |
| --------------------- | --------- | ------------------------------------------------ |
| VIII Datenschutz & EU | ✅        | Artikel geändert, AVV und Grundlage sind Pflicht |
| XI Einfach            | ✅        | kein eigener Server nur für zwei Vorschauen      |

## Review

Geprüft hat GPT-6.2 Sol über Codex in frischem Kontext. Befunde gekürzt, alle umgesetzt. Genannt ist der geprüfte Stand; die Korrektur kommt jeweils mit dem nächsten Commit:

- `b2ea17a`: AK-17 ließ einen EU-Dienst ohne AVV zu → AVV immer Pflicht. Umsetzung: ✅
- `b2ea17a`: Grundlage der Übermittlung bei Google fehlt → ergänzen. Umsetzung: ✅
- `26bef4b`: Eigene Daten des Inhabers bei KI-Abos ohne AVV widersprechen Artikel VIII → Ausnahme vorlegen. Umsetzung: ✅ Satz ergänzt, vom Inhaber freigegeben.
- `26bef4b`, `5797181`: AK-18 zu Repos und CI unvollständig und im Widerspruch zur Definition der Kundenseite → angleichen. Umsetzung: ✅ personenbezogene Kundeninhalte dort ganz ausgeschlossen.
- `b36a88e`: Change-Seite nennt AK-18 nicht → ergänzen. Umsetzung: ✅
- `b83d582`: Grundlage bei Google anders als in der Datenschutzerklärung → angleichen. Umsetzung: ✅
- `5797181`: Review fehlt auf der Change-Seite → hier ablegen. Umsetzung: ✅
- `c5c3d6a`: Definition und Frage 4 schließen die geschützte Vorschau nicht ein → ergänzen. Umsetzung: ✅
- `0f50f7d`: Nachweis zu AK-17 prüft den Eintrag in `docs/dsgvo.md` nicht → ergänzen. Umsetzung: ✅
- `4f7049c`: Zuordnung der Pilotseiten steht laut Spec im privaten Repo, AK-18 schließt das aus → lokal. Umsetzung: ✅
- `f74dabf`: Frage 4 enger als AK-18 → auf AK-17 und AK-18 verweisen. Umsetzung: ✅
- `8f48e57`: 🔴 Nachweis zu AK-17 prüft die Gültigkeit der Grundlage nicht → ergänzen. Umsetzung: ✅
- `8f48e57`: 🟡 Zuordnung von Befund und Commit unklar → erklären. Umsetzung: ✅
- `0cd637c`: 🔴 Verhältnis des neuen Satzes zur Ausnahme für freigegebene Inhalte offen → festlegen. Umsetzung: ✅ Abschnitt „Zusammenspiel“ und Hinweis in `docs/dsgvo.md`; der freigegebene Wortlaut der Constitution bleibt.

Checkliste 1–12 auf `0cd637c`: ✅ außer 2 🔴 · 6 🔴 · 12 🔴 · 4 – · 8 – bis 11 –.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-27 (Chat: Wortlaut, Anpassung von AK-17 und Satz zu den eigenen Daten des Inhabers; AK-18 ohne personenbezogene Inhalte in Repos und CI mit der Freigabe des Plans zu Vorhaben 11)

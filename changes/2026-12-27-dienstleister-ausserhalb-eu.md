# Change: Dienstleister außerhalb der EU

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-27
> Bezug: `CONSTITUTION.md` (v1.4.0, Artikel VIII), `docs/prozess/governance.md`, `docs/dsgvo.md`, `specs/11-site-kit/spec.md` (AK-17)
> Notfall: nein

**Einstufung K:** Berührt personenbezogene Daten, damit mindestens K. AK-17 und AK-18 werden angepasst, neue AKs gibt es nicht.

## Ziel

Artikel VIII verlangte, dass personenbezogene Daten in der EU liegen. Mehrere erfasste Dienstleister verarbeiten sie aber auch in den USA, mit AVV und Grundlage für die Übermittlung, z. B. Cloudflare beim internen Docs-Portal. Die Regel wird an diese Praxis angepasst. Über seine eigenen Daten entscheidet der Inhaber selbst; das hält die bestehende Nutzung der KI-Abos und anderer Dienste ohne AVV fest. Mit der Änderung ist auch die geschützte Vorschau für Kundenseiten ohne eigenen Server möglich.

## Änderung

| Datei                       | Änderung                                                                                                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CONSTITUTION.md`           | 1.4.0 (MINOR): Dienstleister außerhalb der EU mit AVV, gültiger Grundlage und Eintrag erlaubt                                                                              |
| `specs/11-site-kit/spec.md` | AK-17, AK-18 und Constitution-Check an Artikel VIII angeglichen; AK-18 verlangt für Repos und CI außerhalb der EU jetzt auch die Grundlage der Übermittlung, samt Nachweis |
| `docs/dsgvo.md`             | Grundlage der Übermittlung bei Google Workspace ergänzt (laut Cloud Data Processing Addendum)                                                                              |

**Nicht geändert:** Die Ausnahme für Claude Pro und ChatGPT Plus in `docs/dsgvo.md`. Dort fehlt ein AVV, die neue Regel greift also nicht.

**Laufende Vorhaben** (`governance.md`, MINOR): Die Änderung erweitert nur Erlaubtes. Bestehende Specs bleiben gültig, nur `11-site-kit` enthielt die strengere Vorgabe.

## Risiko & Rückweg

- Eine Grundlage für die Übermittlung kann wegfallen, z. B. das EU-US Data Privacy Framework. Dann ist sie nicht mehr gültig, und der Dienst darf nach dem Wortlaut nicht weiter genutzt werden.
- Rückweg: Revert. Danach bräuchte die Vorschau einen Dienst in der EU.

## Nachweis

| Prüfung                                              | Testart               | Ergebnis     |
| ---------------------------------------------------- | --------------------- | ------------ |
| Rechtschreibung, Formatierung, Spec-Check            | automatisiert (lokal) | ✅           |
| Constitution, Spec und Doku widersprechen sich nicht | manuell (Review)      | siehe Review |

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

Ergebnis und Modell stehen in der PR-Beschreibung, damit der geprüfte Head unverändert gemergt wird.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-27 (Chat: Wortlaut, Anpassung von AK-17 und Satz zu den eigenen Daten des Inhabers; die Grundlage der Übermittlung für Repos und CI, die AK-18 übernimmt, mit der Freigabe des Plans zu Vorhaben 11)

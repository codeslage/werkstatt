# Change: Freigegebene Kundeninhalte und Cloud-KI

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-27
> Bezug: `CONSTITUTION.md` (v1.2.1, Artikel VIII), `docs/prozess/aenderungsklassen.md`, `docs/dsgvo.md`, `claude-config/modelle.md`
> Notfall: nein

**Einstufung K:** Berührt personenbezogene Daten, damit mindestens K. Neue AKs gibt es nicht.

## Ziel

Bisher durfte Cloud-KI Kundendaten nur mit AVV verarbeiten. Für Texte, die ohnehin auf einer öffentlichen Webseite stehen oder stehen werden, ist das strenger als nötig. Der Inhaber nimmt sie vorläufig aus, bis ein AVV die Frage regelt.

## Änderung

| Datei                      | Änderung                                                          |
| -------------------------- | ----------------------------------------------------------------- |
| `claude-config/modelle.md` | Regel „Daten Dritter“: vorläufige Ausnahme und ihre Grenzen       |
| `docs/dsgvo.md`            | dieselbe Ausnahme bei der AVV-Regel, nur für Anthropic und OpenAI |

## Risiko & Rückweg

- Auch öffentliche Angaben können personenbezogen sein. Das Restrisiko trägt der Inhaber bewusst; dies ist eine Einschätzung, keine Rechtsberatung.
- Nicht freigegebene Inhalte könnten versehentlich bei Cloud-KI landen. Deshalb muss die Freigabe vorher im privaten Repo dokumentiert sein.
- Rückweg: Revert, dann gilt wieder die strenge Regel.

## Nachweis

| Prüfung                                   | Testart               | Ergebnis     |
| ----------------------------------------- | --------------------- | ------------ |
| Rechtschreibung, Formatierung, Spec-Check | automatisiert (lokal) | ✅           |
| Beide Dateien nennen dieselben Grenzen    | manuell (Review)      | siehe Review |

## Modell und Arbeitszeit

Ausführendes Modell Claude Opus 5.6, Ausweichmodell Claude Sonnet 5.5 (deutsche Texte laut `modelle.md`).

| Was    | Modell          | Start | Ende  | Dauer |
| ------ | --------------- | ----- | ----- | ----- |
| Change | Claude Opus 5.6 | 12:26 | 12:26 | 0:01  |

## Constitution-Kurzcheck

| Artikel               | Bewertung | Anmerkung                                                                  |
| --------------------- | --------- | -------------------------------------------------------------------------- |
| VIII Datenschutz & EU | ⚠️        | bewusste, vorläufige Ausnahme; eng begrenzt und in `dsgvo.md` dokumentiert |
| IX Mensch im Loop     | ✅        | Freigabe durch den Kunden vor der Verarbeitung                             |

## Review

Steht noch aus.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-27 (Chat: öffentliche Texte sind vorerst eine ausdrückliche Ausnahme vom AVV)

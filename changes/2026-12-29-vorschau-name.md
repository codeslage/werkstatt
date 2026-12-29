# Change: Eigener Name für die Vorschau-Adresse

> Klasse: **K** · Status: **Entwurf** · Stand: 2026-12-29
> Bezug: `CONSTITUTION.md`, `docs/adr/0020-geschuetzte-vorschau.md`, `specs/11-site-kit/spec.md` (AK-17)
> Notfall: nein

**Einstufung K:** Ändert Infrastruktur und ein ADR, aber keine Sperre und kein Akzeptanzkriterium.

## Ziel

Der Inhaber möchte einer Vorschau einen sprechenden Namen geben, statt `vorschau-a` oder `vorschau-b`. Der Name steht nicht im öffentlichen Repo, sondern wie die Mail-Liste im privaten Ordner.

## Änderung

| Datei                      | Änderung                                                                     |
| -------------------------- | ---------------------------------------------------------------------------- |
| `infra/tofu/previews/`     | neue Variable `preview_names`; ohne Angabe bleibt `vorschau-<kennung>`       |
| `tools/site-preview/`      | liest die Adresse aus dem Pages-Projekt, statt sie aus der Kennung zu bilden |
| ADR 0020, `kundenseite.md` | eigener Name beschrieben, mit Hinweis auf die öffentliche Sichtbarkeit       |

Projekt, Access-Anwendung und Mail-Liste behalten die Kennung. Bestehende Vorschauen ohne eigenen Namen ändern sich nicht.

## Risiko & Rückweg

- Der Name ist über DNS und Zertifikatslisten öffentlich sichtbar. Deshalb höchstens ein Vorname, mit Einverständnis des Kunden.
- Fehlt die Variable bei einem späteren Lauf, plant OpenTofu die Rückbenennung. Der Plan wird vor jeder Anwendung gelesen.
- Hat ein Projekt keine oder mehrere Vorschau-Adressen, bricht der Upload ab.
- Rückweg: Revert; ein Name wird durch Entfernen aus der privaten Datei zurückgenommen.

## Nachweis

| Prüfung                                                      | Testart                         | Ergebnis |
| ------------------------------------------------------------ | ------------------------------- | -------- |
| Upload prüft die Sperre am eigenen Namen, vorher und nachher | automatisiert                   | ✅       |
| Ohne Namen unveränderte Adressen, ungültige Namen abgelehnt  | `tofu test` mit Attrappe, lokal | ✅       |
| Plan ändert nichts an der bestehenden Vorschau               | manuell, Inhaber liest den Plan | offen    |

## Modell und Arbeitszeit

| Was       | Modell          | Start | Ende  | Dauer |
| --------- | --------------- | ----- | ----- | ----- |
| Umsetzung | Claude Opus 5.6 | 13:53 | 13:56 | 3 min |

## Constitution-Kurzcheck

| Artikel           | Bewertung | Anmerkung                                         |
| ----------------- | --------- | ------------------------------------------------- |
| VII Sicher        | ✅        | Sperre unverändert, Name wird geprüft             |
| VIII Datenschutz  | ✅        | Name nur privat gespeichert, Einverständnis nötig |
| XII Dokumentieren | ✅        | ADR und Runbook angepasst                         |

## Review

Offen.

## Freigabe

Offen.

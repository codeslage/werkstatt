# Change: Knip kennt die Projektdateien wieder, Push-Schutz erkennt WhatsApp-Links

> Klasse: **K** · Status: **Entwurf** · Stand: 2026-12-31
> Bezug: `CONSTITUTION.md` (v1.2.1), `docs/prozess/aenderungsklassen.md`, `specs/11-site-kit/` (AK-18)
> Notfall: nein

## Ziel

Zwei Fehler beheben, die beim Anbinden einer Kundenseite aufgefallen sind:

1. Seit #153 hat `knip.json` einen Abschnitt `workspaces`. Damit ignoriert Knip `entry` auf oberster Ebene, und `eslint.project.js` sowie `prettier.project.js` gelten in Projekten als ungenutzt. Deren CI würde beim nächsten Sync rot.
2. `site-kit-check-push` findet eine Telefonnummer nicht, wenn die Landesvorwahl ohne Plus steht, wie in Links zu `wa.me`.

## Änderung

- `knip.json`: `entry` steht jetzt unter `workspaces` → `.`. Die Datei gehört zum CWK und kommt per Sync in die Projekte.
- `packages/site-kit/src/private/search.js`: `49` gilt neben `+49`, `0049` und `0` als Beginn der Nummer. Version 0.2.1.

## Risiko & Rückweg

Der Push-Schutz schlägt etwas öfter an, aber nur bei der vollständigen eigenen Nummer ohne weitere Ziffern davor oder danach. Rückweg: PR zurücknehmen. Kundenseiten bekommen die Korrektur erst mit dem Tag `site-kit-v0.2.1` und dem Update der Abhängigkeit.

## Nachweis

| Prüfung                                                      | Testart       | Ergebnis               |
| ------------------------------------------------------------ | ------------- | ---------------------- |
| Projektdateien mit der echten `knip.json`                    | automatisiert | vorher rot, jetzt grün |
| Nummer im WhatsApp-Link, längere Ziffernfolge ohne Fehlalarm | automatisiert | vorher rot, jetzt grün |
| Knip in `werkstatt` und in einem angebundenen Projekt        | manuell       | ohne Befund            |

## Modell und Arbeitszeit

| Was       | Modell          | Start | Ende | Dauer         |
| --------- | --------------- | ----- | ---- | ------------- |
| Umsetzung | Claude Opus 5.6 | –     | –    | nicht erfasst |

## Constitution-Kurzcheck

- II ✅ Tests zuerst, vor der Korrektur rot
- VI ✅ nur erfundene Nummern
- XV ✅ keine Prüfung gelockert

## Review

Steht aus.

## Freigabe

Freigegeben durch den Inhaber am: steht aus

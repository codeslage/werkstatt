# Change: Knip kennt die Projektdateien wieder, Push-Schutz erkennt WhatsApp-Links

> Klasse: **K** · Status: **Entwurf** · Stand: 2026-12-31
> Bezug: `CONSTITUTION.md` (v1.5.0), `docs/prozess/aenderungsklassen.md`, `specs/11-site-kit/` (AK-18)
> Notfall: nein

## Ziel

Zwei Fehler beheben, die beim Anbinden einer Kundenseite aufgefallen sind:

1. Seit #153 hat `knip.json` einen Abschnitt `workspaces`. Damit ignoriert Knip `entry` auf oberster Ebene, und `eslint.project.js` sowie `prettier.project.js` gelten in Projekten als ungenutzt. Deren CI würde beim nächsten Sync rot.
2. `site-kit-check-push` findet eine Telefonnummer nicht, wenn die Landesvorwahl ohne Plus steht, wie in Links zu `wa.me`.

## Änderung

- `knip.json`: `entry` steht jetzt unter `workspaces` → `.`. Die Datei gehört zum CWK und kommt per Sync in die Projekte.
- `packages/site-kit/src/private/search.js`: `49` ohne Plus gilt als Vorwahl, wenn die Nummer ohne Trennzeichen folgt und mindestens 7 Ziffern hat. Steht die Nummer in den Angaben selbst mit `49` ohne Plus, wird sie genauso erkannt. Version 0.2.1.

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

GPT-6.2 Sol zu `d4dea1f`, 2 🔴 und 1 ⚪. Umsetzung: Claude Opus 5.6.

- 🔴 Nummer steht in den Angaben mit `49` ohne Plus: behoben, Test vorher rot.
- 🔴 Fehlalarm bei `49` vor einer Postleitzahl: behoben, Test vorher rot.
- ⚪ Version der Constitution: korrigiert.

Nachprüfung zu `215d34f`, 2 🔴. Danach gab es kein weiteres Review.

- 🔴 Nummer mit getrenntem `00 49` in den Angaben: behoben, Test vorher rot.
- 🔴 Ein Feld, das nur aus einer Referenz wie `49-1234567` besteht, gilt als Telefonnummer: bleibt so. Der Push-Schutz kennt keine festen Feldnamen und kann die Fälle nicht unterscheiden. Ein seltener Fehlalarm hält nur einen Push an, eine übersehene Nummer wäre veröffentlicht.

## Freigabe

Freigegeben durch den Inhaber am: steht aus

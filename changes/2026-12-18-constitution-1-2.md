# Change: Constitution 1.2.0 – Constitution-Check nur in der Spec

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-18
> Bezug: `CONSTITUTION.md` (v1.2.0), `docs/prozess/governance.md`, `docs/prozess/sdd-ablauf.md`, `changes/2026-12-18-prozess-schlank-1.md`
> Notfall: nein

**Einstufung K:** Constitution, Prozessdokumente, Vorlagen, Befehle und `tools/spec-check` ändern sich, neue AKs für Nutzer gibt es nicht. Constitution-Änderung als **MINOR** (1.1.0 → 1.2.0), vom Inhaber am 2026-12-18 ausdrücklich gutgeheißen (Prozess-Verschlankung, Runde 2).

## Ziel

Der Constitution-Check kostete in jeder Spec und jedem Plan 16 Zeilen, meist „–“, und wurde doppelt gepflegt. Künftig steht er nur in der Spec und nennt nur die berührten Artikel. Artikel XIV passt zur Zeiterfassung aus Runde 1: Soll grob je Vorhaben, kein Soll je Task.

## Änderung

| Datei                                         | Änderung                                                                                                                                          |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CONSTITUTION.md`                             | 1.2.0: Check nur in der Spec, nur berührte Artikel (✅ oder ⚠️ mit Begründung), Plan ergänzt die Spec; XIV: Soll/Ist je Vorhaben, nur Arbeitszeit |
| `tools/spec-check/`                           | Plan ohne Check gültig; `artikel-fehlt` entfällt; neu `artikel-unbekannt` und `constitution-check-leer`; Tests angepasst                          |
| `specs/_vorlagen/spec.md`, `plan.md`          | Spec-Tabelle mit Hinweis statt 16 Zeilen; Plan ohne Check                                                                                         |
| `/sdd-specify`, `/sdd-plan`                   | Check nur berührte Artikel; Plan ergänzt die Spec                                                                                                 |
| `docs/prozess/governance.md`, `sdd-ablauf.md` | Prüfung und Stufe 3 angepasst                                                                                                                     |

**Bewusst nicht geändert:** Bestehende Specs und Pläne behalten ihre vollständigen Checks (bleiben gültig). Die Constitution-Checkliste im PR-Template bleibt.

## Risiko & Rückweg

- Ein berührter Artikel wird vergessen: Das Review (Checkliste 1–12) prüft weiter alle Artikel am Code; die Analyse prüft Spec gegen Constitution.
- Rückweg: Revert.

## Nachweis

| Prüfung                                     | Testart                                               | Ergebnis |
| ------------------------------------------- | ----------------------------------------------------- | -------- |
| `spec-check`: Regeln neu, alte Specs gültig | automatisiert (`tools/spec-check/test/check.test.ts`) | offen    |
| CI (Lint, Typecheck, Rechtschreibung, knip) | automatisiert                                         | offen    |

## Arbeitszeit

| Was                | Modell                  | Start | Ende  | Dauer |
| ------------------ | ----------------------- | ----- | ----- | ----- |
| Doku, Constitution | Claude Opus 5.5         | 13:10 | 13:20 | 0:10  |
| `spec-check`       | Qwen 4 lokal (OpenCode) | 13:15 | 13:28 | 0:13  |

## Constitution-Kurzcheck

| Artikel                   | Bewertung | Anmerkung                          |
| ------------------------- | --------- | ---------------------------------- |
| I Spec zuerst             | ✅        | Check bleibt Pflicht in jeder Spec |
| XIV Messen statt schätzen | ✅        | Soll/Ist bleibt, nur gröber        |
| XV Kein unnötiger Code    | ✅        | Prüfregel entfernt statt umgangen  |

## Review

Ergebnis des Agents `code-reviewer` (unverändert eingefügt).

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-18 (Chat, Constitution 1.2.0 MINOR)

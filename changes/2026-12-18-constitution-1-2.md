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

**Bewusst nicht geändert:** Bestehende Specs und Pläne behalten ihre vollständigen Checks (bleiben gültig).

**Laufende Vorhaben (`governance.md`, MINOR):** `05-projekt-plattform` und `09-content-pipeline` geprüft: Ihre vollständigen Checks bleiben gültig, kein Artikel wird durch 1.2.0 anders bewertet (XIV bleibt ✅, Soll/Ist wird künftig nur gröber geführt). Der Bezug bleibt bewusst bei v1.1.0, bis die Spec ohnehin geändert wird. Die Constitution-Checkliste im PR-Template bleibt.

## Risiko & Rückweg

- Ein berührter Artikel wird vergessen: Das Review (Checkliste 1–12) prüft weiter alle Artikel am Code; die Analyse prüft Spec gegen Constitution.
- Rückweg: Revert.

## Nachweis

| Prüfung                                     | Testart                                               | Ergebnis                |
| ------------------------------------------- | ----------------------------------------------------- | ----------------------- |
| `spec-check`: Regeln neu, alte Specs gültig | automatisiert (`tools/spec-check/test/check.test.ts`) | ✅ 16/16                |
| CI (Lint, Typecheck, Rechtschreibung, knip) | automatisiert                                         | ✅ lokal, CI im PR #133 |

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

Ergebnis des Agents `code-reviewer` (Opus 5.5, frischer Kontext), unverändert:

> **Ergebnis: mergebar.** Keine Blocker. 2 Sollte, 2 Hinweise. Ausgeführt und grün: Unit-Tests (632, davon 16 spec-check), `spec-check` über `specs/`, Lint, Prettier, cspell, knip, Typecheck.
>
> | #   | Grad    | Datei:Zeile                                                        | Befund                                                                                                                                                                                                                 | Vorschlag                                                                   |
> | --- | ------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
> | 1   | Sollte  | `changes/2026-12-18-constitution-1-2.md`, „Bewusst nicht geändert“ | `governance.md:28` verlangt nach MINOR, den Check laufender Specs neu zu bewerten und die Bezüge zu prüfen. Laufend: `05-projekt-plattform`, `09-content-pipeline` (Bezug v1.1.0); die Prüfung ist nicht dokumentiert. | 05 und 09 namentlich mit Ergebnis nennen; Bezug v1.1.0 bewusst entscheiden. |
> | 2   | Sollte  | Change-Seite, Nachweis und Review                                  | Nachweis „offen“, Review leer, Status schon „Freigegeben“.                                                                                                                                                             | Ergebnisse und Review vor dem Merge eintragen.                              |
> | 3   | Hinweis | `tools/spec-check/src/check.ts:6`                                  | Checker akzeptiert weiter „–“, obwohl nicht berührte Artikel nicht mehr in der Tabelle stehen sollen; für Altbestände gewollt.                                                                                         | Im Kommentar begründen.                                                     |
> | 4   | Hinweis | `docs/prozess/governance.md:28`                                    | Satz 1 nennt „Specs und Pläne“, Satz 2 „laufender Specs“; korrekt, aber leicht verwirrend.                                                                                                                             | Optional.                                                                   |
>
> Checkliste: 1 ✅ · 2 ✅ · 3 ✅ (Teständerung begründet) · 4 – · 5 ✅ · 6–8 – · 9 ✅ · 10 keine neuen Abhängigkeiten · 11 – · 12 teilweise (Befunde 1, 2).

**Umsetzung:** 1 ✅ Abschnitt „Laufende Vorhaben“ ergänzt · 2 ✅ Nachweis und Review eingetragen · 3 ✅ Kommentar in `check.ts` · 4 bewusst gelassen (inhaltlich korrekt).

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-18 (Chat, Constitution 1.2.0 MINOR)

# Change: Qwen nicht mehr im Review

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-18
> Bezug: `CONSTITUTION.md` (v1.2.0, Artikel II und XIV), `docs/prozess/code-review.md`, `docs/prozess/aenderungsklassen.md`, `claude-config/modelle.md`
> Notfall: nein

**Einstufung K:** Ändert, wer das KI-Review macht. Das regeln die Prozessdokumente `code-review.md` und `aenderungsklassen.md`. Neue AKs gibt es nicht.

## Ziel

Seit Change `2026-12-18-review-schlank` prüft Qwen 4 bei M allein und bei K und V vor `code-reviewer`. Der Blindtest vom 2026-12-18 hat 10 alte PRs mit bekannten 🔴-Befunden je dreimal prüfen lassen. Ohne die zwei Fälle mit Ersatzpatches erkannte Qwen ohne Werkzeuge und mit OpenCode und Werkzeugen jeweils 1 von 24 Blocker-Befunden als rot (Zahl ohne Werkzeuge am 2026-12-24 korrigiert, vorher stand hier 0). Ein Review mit Werkzeugen dauerte im Median 7 Minuten. Das reicht weder als alleinige Prüfung bei M noch als Vorprüfung bei K und V, die vor allem Zeit kostet. Der Inhaber hat entschieden, Qwen als Reviewer ganz zu streichen.

## Änderung

| Datei                                                                          | Änderung                                                                                           |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `docs/prozess/code-review.md`                                                  | Ebene 2: in jeder Klasse `code-reviewer`; Qwen-Vorprüfung und Trennregel entfallen, mit Begründung |
| `docs/prozess/aenderungsklassen.md`                                            | Review in jeder Klasse durch `code-reviewer`                                                       |
| `.claude/commands/change.md`, `hotfix.md`, `sdd-implement.md`, `sdd-verify.md` | starten nur noch `code-reviewer`                                                                   |
| `claude-config/modelle.md`                                                     | Zeile Code-Review: Opus 5.5 (`code-reviewer`)                                                      |

**Bewusst nicht geändert:** Secrets und sensible Daten verarbeitet weiterhin nur Qwen lokal. Die zweite Meinung mit Astra bei Risiko-PRs bleibt. Welches Modell `code-reviewer` künftig nutzt, entscheidet der Inhaber, wenn die Läufe von Astra und Sol ausgewertet sind.

## Risiko & Rückweg

- Mehr Verbrauch im Claude-Abo bei M. M-PRs sind klein, das Review ist entsprechend kurz. Bei K und V spart der Wegfall der Vorprüfung Zeit.
- Rückweg: Revert.

## Nachweis

| Prüfung                                   | Testart                           | Ergebnis                                           |
| ----------------------------------------- | --------------------------------- | -------------------------------------------------- |
| Blindtest Qwen ohne und mit Werkzeugen    | manuell, 30 + 28 Läufe 2026-12-18 | ✅ Ergebnis 6/36 und 8/36 rot, ohne #1/#27 1 und 1 |
| Rechtschreibung, Formatierung, Spec-Check | automatisiert (lokal und CI #137) | ✅                                                 |

## Modell und Arbeitszeit

Ausführendes Modell Claude Opus 5.5, Ausweichmodell Claude Sonnet 5.5 (deutsche Texte laut `modelle.md`).

| Was    | Modell          | Start | Ende  | Dauer |
| ------ | --------------- | ----- | ----- | ----- |
| Change | Claude Opus 5.5 | 20:30 | 20:40 | 0:10  |

## Constitution-Kurzcheck

| Artikel                    | Bewertung | Anmerkung                                                             |
| -------------------------- | --------- | --------------------------------------------------------------------- |
| II Tests beweisen die Spec | ✅        | Review bleibt in jeder Klasse Pflicht, jetzt mit dem stärkeren Prüfer |
| XIV Messen statt schätzen  | ✅        | Entscheidung stützt sich auf den Blindtest                            |

## Review

Geprüft hat `code-reviewer` (Claude Opus 5.5) in frischem Kontext:

> ## Review feature/qwen-review-raus, 898a547 · ✅ mergebar
>
> Keine Blocker. Der Diff tut, was die Change-Seite beschreibt; außerhalb von `changes/` kein Verweis mehr auf Qwen als Reviewer, Secrets lokal bleibt.
>
> - 🟡 Change-Seite · Abschnitte „Constitution-Kurzcheck“ und „Freigabe“ fehlen → nach Vorlage ergänzen. Umsetzung: ✅
> - 🔵 Change-Seite · Nachweis Rechtschreibung/Format/Spec-Check steht auf „offen“ → auf ✅ setzen. Umsetzung: ✅
> - 🔵 `docs/prozess/code-review.md` · „aus einer der Prüfungen“ und „je Modell“ klingen nach zwei Prüfern → „(bei zweiter Meinung)“. Umsetzung: ✅
>
> Checkliste 1–12: ✅ außer 1 🟡; 3, 4, 6–8, 10, 11 – (reine Doku). Lokal grün: spellcheck, format, spec-check.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-18 (Chat: „Nimm Qwen als Reviewer raus“)

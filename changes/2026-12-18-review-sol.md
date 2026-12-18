# Change: Code-Review mit Sol

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-18
> Bezug: `CONSTITUTION.md` (v1.2.0, Artikel II und XIV), `docs/prozess/code-review.md`, `docs/prozess/aenderungsklassen.md`, `claude-config/modelle.md`
> Notfall: nein

**Einstufung K:** Ändert, welches Modell das KI-Review macht. Das regeln die Prozessdokumente `code-review.md` und `aenderungsklassen.md`. Neue AKs gibt es nicht.

## Ziel

Der Blindtest vom 2026-12-18 hat 10 alte PRs mit bekannten 🔴-Befunden je dreimal prüfen lassen, alle Modelle mit derselben Prüfanweisung und Werkzeugen. Ohne die zwei Fälle mit Ersatzpatches erkannte GPT-6.2 Sol 9 von 24 Blocker-Befunden als rot, Sonnet 5.5 3, GPT-6.3 Astra 2 und Qwen 4 1. Sol brauchte im Median 43 Sekunden je Review. Der Inhaber hat entschieden, Sol als Reviewer zu nehmen.

## Änderung

| Datei                                                                          | Änderung                                                                                                                                      |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/prozess/code-review.md`                                                  | Ebene 2: Review-Modell laut `modelle.md` (derzeit Sol über Codex) mit der Prüfanweisung `code-reviewer`; ohne Codex der Agent `code-reviewer` |
| `docs/prozess/aenderungsklassen.md`                                            | Review durch das Review-Modell nach `code-review.md`                                                                                          |
| `.claude/commands/change.md`, `hotfix.md`, `sdd-implement.md`, `sdd-verify.md` | starten das Review nach `code-review.md` statt fest den Agent                                                                                 |
| `claude-config/modelle.md`                                                     | Zeile Code-Review: Sol über Codex, Ausweichen und zweite Meinung bei Risiko-PRs Opus 5.5                                                      |

**Bewusst nicht geändert:** Die Prüfanweisung `.claude/agents/code-reviewer.md` bleibt unverändert und gilt für jedes Review-Modell. Eine schärfere Anweisung zu Schweregraden folgt getrennt.

## Risiko & Rückweg

- Das Review hängt am Codex-Kontingent. Ist es erschöpft, prüft der Agent `code-reviewer` mit Claude.
- Die zweite Meinung bei Risiko-PRs geht von Astra an Opus, weil Astra im Blindtest schwächer war. Annahme, vom Inhaber zu bestätigen.
- Rückweg: Revert.

## Nachweis

| Prüfung                                   | Testart                         | Ergebnis                                        |
| ----------------------------------------- | ------------------------------- | ----------------------------------------------- |
| Blindtest Sol, Astra, Sonnet, Qwen        | manuell, je 30 Läufe 2026-12-18 | ✅ Sol 19/36 und 9/24 rot, Bericht beim Inhaber |
| Rechtschreibung, Formatierung, Spec-Check | automatisiert (lokal und CI)    | ✅                                              |

## Modell und Arbeitszeit

Ausführendes Modell Claude Opus 5.5, Ausweichmodell Claude Sonnet 5.5 (deutsche Texte laut `modelle.md`).

| Was    | Modell          | Start | Ende  | Dauer |
| ------ | --------------- | ----- | ----- | ----- |
| Change | Claude Opus 5.5 | 21:05 | 21:15 | 0:10  |

## Constitution-Kurzcheck

| Artikel                    | Bewertung | Anmerkung                                                               |
| -------------------------- | --------- | ----------------------------------------------------------------------- |
| II Tests beweisen die Spec | ✅        | Review bleibt in jeder Klasse Pflicht, mit dem im Test stärksten Prüfer |
| XIV Messen statt schätzen  | ✅        | Entscheidung stützt sich auf den Blindtest                              |

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-18 (Chat: „Nimm Sol als Reviewer“)

## Review

Geprüft hat GPT-6.2 Sol über Codex in frischem Kontext, als erstes Review nach der neuen Regel:

> ## Review `feature/review-sol` · Head `5046d31` · ❌ blockiert
>
> - 🔴 GPT-6.2 Sol · `docs/prozess/code-review.md:20` · „In jeder Klasse“ schickt auch ein Review mit sensiblen Daten an Sol über Codex, entgegen der Datenregel in `sdd-ablauf.md` und `docs/dsgvo.md` → Datenregel vor der Modellwahl ausdrücklich anwenden. Umsetzung: ✅ Punkt „Daten vor Modell“ ergänzt (nur lokal, sonst Inhaber fragen).
> - 🟡 GPT-6.2 Sol · `claude-config/modelle.md:9` · Fällt Sol bei einem Risiko-PR aus, wäre Opus Erst- und Zweitprüfer, entgegen „durch ein anderes Modell“ → für diesen Fall ein anderes Modell nennen. Umsetzung: ✅ dann Sonnet 5.5 als zweite Meinung.
>
> Lokal grün: spellcheck, format, spec-check, typecheck, lint, 634 Unit-Tests, `git diff --check`. Checkliste 1–12: 1 ✅ · 2 🟡 · 3 ✅ · 4 – · 5 ✅ · 6 🔴 · 7 – · 8 – · 9 ✅ · 10 – · 11 – · 12 🔴/🟡.

Nachprüfung durch Sol auf `0be3da2`: beide Befunde behoben, ✅ mergebar.

> - 🟡 GPT-6.2 Sol · `docs/prozess/code-review.md:23` · Qwen pauschal ausgeschlossen, obwohl `modelle.md` es für sensible Daten vorsieht → Ausschluss auf reguläre Reviews beschränken. Umsetzung: ✅

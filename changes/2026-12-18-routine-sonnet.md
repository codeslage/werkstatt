# Change: Routine-Code zuerst mit Sonnet statt lokal

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-18
> Bezug: `CONSTITUTION.md` (v1.2.0, Artikel XI und XIV), `docs/prozess/sdd-ablauf.md` („Modellwahl“), `claude-config/modelle.md`
> Notfall: nein

**Einstufung K:** Ändert die Leiter-Regel im Prozessdokument `sdd-ablauf.md` und die persönliche Modellzuordnung. Neue AKs gibt es nicht.

## Ziel

Bisher galt für Routine-Code „lokal vor Abo“, also zuerst Qwen 4. Zwei Messungen vom 2026-12-18 sprechen dagegen. Für den Umbau von `spec-check` in #133 (rund 45 Zeilen samt Tests) brauchte Qwen 13 Minuten. In einem direkten Vergleich mit gleicher Aufgabe und gleichen Voraussetzungen (eigene Sitzung des Inhabers) war Sonnet 5.5 deutlich schneller, lieferte das bessere Ergebnis und verbrauchte wenige Tokens. Der Inhaber hat entschieden: Coding-Aufgaben gehen zuerst an Sonnet.

## Änderung

| Datei                        | Änderung                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/prozess/sdd-ablauf.md` | Leiter: Routine beginnt beim günstigsten Modell, das sie zügig schafft; lokal nur, wenn die Daten es verlangen oder Zeit keine Rolle spielt |
| `claude-config/modelle.md`   | Routine: Sonnet 5.5, ausweichen auf Sol, dann Astra/Opus; Qwen nur für Secrets und Läufe über Nacht                                         |

**Bewusst nicht geändert:** Secrets und sensible Daten verarbeitet weiterhin nur das lokale Modell. Die Rolle von Qwen im Review (`code-review.md`) bleibt, bis der Blindtest ausgewertet ist.

## Risiko & Rückweg

- Mehr Verbrauch im Claude-Abo. Gegenmittel: die Kontingentregel in `sdd-ablauf.md`, nach der bei knappem Abo auf Sol ausgewichen wird.
- Rückweg: Revert.

## Nachweis

| Prüfung                                                  | Testart                                     | Ergebnis                                                                            |
| -------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------- |
| Vergleich Qwen gegen Sonnet bei derselben Coding-Aufgabe | manuell, Sitzung des Inhabers am 2026-12-18 | ✅ Sonnet schneller, besser, wenig Tokens; Qwen 13 Minuten für `spec-check` in #133 |
| Rechtschreibung, Formatierung, Spec-Check                | automatisiert (CI)                          | offen                                                                               |

## Modell und Arbeitszeit

Ausführendes Modell Claude Opus 5.5, Ausweichmodell Claude Sonnet 5.5 (deutsche Texte laut `modelle.md`).

| Was    | Modell          | Start | Ende  | Dauer |
| ------ | --------------- | ----- | ----- | ----- |
| Change | Claude Opus 5.5 | 17:10 | 17:20 | 0:10  |

## Constitution-Kurzcheck

| Artikel                    | Bewertung | Anmerkung                              |
| -------------------------- | --------- | -------------------------------------- |
| XI Einfach vor vollständig | ✅        | kein neues Werkzeug                    |
| XIV Messen statt schätzen  | ✅        | Entscheidung stützt sich auf Messungen |

## Review

Qwen-Vorprüfung ausgelassen: Ollama war während des Reviews durch den laufenden Blindtest (Qwen über OpenCode) belegt, ein zweiter Lauf hätte die Messung verfälscht. Geprüft hat `code-reviewer` (Claude Opus 5.5) in frischem Kontext:

> ## Review feature/routine-sonnet, d2eeef5 · ✅ mergebar
>
> Keine Blocker. Der Diff tut, was die Change-Seite beschreibt; Ausnahmen (Secrets nur lokal, Qwen im Review) bleiben; nirgends mehr „lokal vor Abo“.
>
> - 🔵 `claude-config/modelle.md:23`, Change-Seite · „etwa fünfmal langsamer“ ist nicht nachrechenbar (Sonnet-Zeit fehlt) → Zahl belegen oder „deutlich langsamer“. Umsetzung: ✅ „deutlich langsamer (13 Minuten für rund 45 Zeilen samt Tests)“
> - 🔵 Change-Seite · Abschnitt heißt „Arbeitszeit“ statt „Modell und Arbeitszeit“, Ausweichmodell fehlt → nach Vorlage. Umsetzung: ✅
> - 🔵 `claude-config/modelle.md:3` · Kopf schreibt die neue Routine-Zeile der Abstimmung mit Astra zu → Verweis auf diesen Change. Umsetzung: ✅
>
> Checkliste 1–12: ✅ außer 2–4, 6–8, 10, 11 – (reine Doku); 12 ✅ mit Hinweisen. Lokal grün: spellcheck, format, spec-check.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-18 (Chat: „Sonnet für Coding-Aufgaben nehmen“)

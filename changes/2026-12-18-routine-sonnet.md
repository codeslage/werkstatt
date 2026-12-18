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

| Prüfung                                                  | Testart                                     | Ergebnis                                  |
| -------------------------------------------------------- | ------------------------------------------- | ----------------------------------------- |
| Vergleich Qwen gegen Sonnet bei derselben Coding-Aufgabe | manuell, Sitzung des Inhabers am 2026-12-18 | ✅ Sonnet schneller, besser, wenig Tokens |
| Rechtschreibung, Formatierung, Spec-Check                | automatisiert (CI)                          | offen                                     |

## Arbeitszeit

| Was    | Modell          | Start | Ende  | Dauer |
| ------ | --------------- | ----- | ----- | ----- |
| Change | Claude Opus 5.5 | 17:10 | 17:20 | 0:10  |

## Constitution-Kurzcheck

| Artikel                    | Bewertung | Anmerkung                              |
| -------------------------- | --------- | -------------------------------------- |
| XI Einfach vor vollständig | ✅        | kein neues Werkzeug                    |
| XIV Messen statt schätzen  | ✅        | Entscheidung stützt sich auf Messungen |

## Review

Ergebnis des Reviews, unverändert eingefügt.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-18 (Chat: „Sonnet für Coding-Aufgaben nehmen“)

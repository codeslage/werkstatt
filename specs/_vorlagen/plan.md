# NN – Titel: Plan

> Status: **Entwurf** | Freigegeben
> Stand: JJJJ-MM-TT
> Bezug: `spec.md` (Status: Freigegeben), `CONSTITUTION.md` (vX.Y.Z)
> SDD-Stufe: 3 Plan

<!-- WIE wird die freigegebene Spec umgesetzt? -->

## Technischer Ansatz

Kurzbeschreibung; zugehörige ADRs in `docs/adr/`.

## Bausteine & Struktur

Welche Apps, Pakete und Module werden angelegt oder geändert? Erlaubte Abhängigkeitsrichtungen?

## Datenmodell & Schnittstellen

## Schritte (je ein PR)

### Schritt 1 – …

## Teststrategie

| AK   | Testart                                                      | Wo  |
| ---- | ------------------------------------------------------------ | --- |
| AK-1 | Unit / API / Browser / Integration / Infra / manuell (Grund) |     |

## Abnahmetests

Vorgaben für den Agent `test-autor`, der je PR-Gruppe vor der Umsetzung die Abnahmetests schreibt (`sdd-ablauf.md`, „Abnahmetests zuerst“). Er sieht nur Spec und Plan, deshalb müssen die Schnittstellen oben so genau sein, dass sich dagegen testen lässt (Endpunkte, Felder, Fehlerfälle; in der Oberfläche die sichtbaren Bezeichnungen der Bedienelemente).

| Punkt               | Festlegung                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| Werkzeug API        | z. B. Vitest gegen den laufenden Dienst                                                        |
| Werkzeug Browser    | z. B. Playwright; für jedes AK mit „(Oberfläche)“ Pflicht                                      |
| Ort der Testdateien | z. B. `apps/<app>/abnahme/pr-xx.spec.ts`                                                       |
| Befehl              | eigener Befehl, nicht Teil von `pnpm test` (rote Abnahmetests brechen sonst jede Task-Prüfung) |
| CI                  | Job, der den Befehl in jedem PR ausführt                                                       |
| Neue Abhängigkeit   | keine / welche, mit Begründung (Artikel XI)                                                    |

## Constitution-Check

| Artikel                          | Bewertung | Anmerkung |
| -------------------------------- | --------- | --------- |
| I Spec zuerst                    |           |           |
| II Tests beweisen die Spec       |           |           |
| III Kleine Schritte              |           |           |
| IV Fragen statt raten            |           |           |
| V Keine zerstörerischen Aktionen |           |           |
| VI Secrets nie ins Repo          |           |           |
| VII Sicher als Standard          |           |           |
| VIII Datenschutz & EU            |           |           |
| IX Mensch im Loop                |           |           |
| X Reproduzierbar                 |           |           |
| XI Einfach vor vollständig       |           |           |
| XII Offen dokumentieren          |           |           |
| XIII Wiederverwendbar            |           |           |
| XIV Messen statt schätzen        |           |           |
| XV Kein unnötiger Code           |           |           |
| XVI Fehler sind sichtbar         |           |           |

## Risiken

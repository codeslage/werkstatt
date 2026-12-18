# Change: Lokale E2E-Tests mit eigener Vorschau

> Klasse: **K** · Status: **Umgesetzt** · Stand: 2026-12-18
> Bezug: `CONSTITUTION.md` (v1.1.0), `docs/prozess/aenderungsklassen.md`, `specs/06-webseite/retro.md` (Was lief schlecht)
> Notfall: nein

## Ziel

Jeder lokale E2E-Lauf soll die frisch gebaute Webseite aus dem eigenen Arbeitsstand prüfen. In Vorhaben 06 hat Playwright eine fremde Vorschau auf Port 4321 übernommen. Dadurch schlugen zwei Tests irrtümlich fehl. Ein veralteter Build könnte ebenso Fehler verdecken.

## Änderung

In `apps/web/playwright.config.ts` setzen wir für beide Vorschauen `reuseExistingServer: false`. Damit gilt lokal dieselbe Regel wie in der CI. Playwright startet den Build und die Vorschau für die normale Seite (4321) und die Variante mit Beacon (4322) selbst. Antwortet dort bereits eine Vorschau, bricht der Lauf vor den Tests ab.

Andere feste Ports könnten ebenfalls belegt sein. Die bisherigen Ports und Testadressen bleiben deshalb erhalten.

## Risiko & Rückweg

Eine laufende Vorschau kann den lokalen Teststart blockieren. In diesem Fall warten, bis der Port frei ist, und den Lauf wiederholen. Fremde Prozesse bleiben unangetastet. Ein Revert des Commits stellt die bisherige lokale Wiederverwendung samt Fehlerrisiko wieder her.

## Nachweis

Vor der Änderung auf jedem Port einzeln einen lokalen HTTP-Testserver starten, der auf `/` mit Status 200 antwortet und Anfragen protokolliert. Ohne gesetztes `CI` jeweils einen passenden E2E-Test ausführen. Nach der Änderung beide Versuche wiederholen. Eine Anfrage zur Erreichbarkeit ist zulässig.

| Prüfung                                                                                  | Testart       | Ergebnis                                                                                                    |
| ---------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------- |
| Vorher gelangen Testanfragen an den fremden Server                                       | manuell       | Bestätigt. Der Browser rief `/impressum/` auf 4321 und `/` auf 4322 ab. Beide Tests scheiterten.            |
| Nachher meldet Playwright für jeden belegten Port einen Konflikt, bevor ein Test beginnt | manuell       | Bestätigt. Beide Läufe endeten mit `is already used` und Exit 1. Nur die Prüfung der Erreichbarkeit kam an. |
| Mit freien Ports laufen beide Builds und `pnpm test:e2e` in `apps/web` erfolgreich       | automatisiert | 95 von 95 grün                                                                                              |
| `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm spellcheck`                            | automatisiert | grün, 629 von 629 Unit-Tests                                                                                |

## Constitution-Kurzcheck

- ✅ I und II – Freigabe vor Umsetzung, Fehler vor der Korrektur nachweisen.
- ✅ XI und XVI – Bestehende Playwright-Option nutzen und Portkonflikte sichtbar machen.

## Arbeitszeit

Modell: GPT-6.3 Astra (Codex)

- Entwurf und Regelprüfung (12:05:22–12:05:42 Uhr MEZ) · 20 Sekunden
- Nachweis, Umsetzung und lokale Prüfungen (12:10:11–12:11:13 Uhr MEZ) · 62 Sekunden
- Gesamt ohne Wartezeit · 82 Sekunden

## Review

Ergebnis des Agents `code-reviewer` (unverändert, Durchlauf 1 auf `e7d4787`):

Ergebnis: ✅ mergebar (keine offenen 🔴)

| #   | Grad | Datei:Zeile                                             | Befund                                                                                                                                                                                                                                                | Fehlerfall                                                                                                                                                                                 | Artikel |
| --- | ---- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| 1   | 🟡   | `specs/06-webseite/retro.md:97`                         | Diese Änderung setzt die Retro-Maßnahme „Lokale E2E-Läufe auf eigenen Ports oder ohne `reuseExistingServer` …“ um. In der Spalte für den Stand steht aber weiter „offen“. Andere Zeilen tragen dort Entscheidung und PR, z. B. Zeile 99 mit „in #86“. | Nach dem Merge gilt die Maßnahme in der Retro weiter als offen. Wer die offenen Retro-Punkte auswertet, plant sie dann ein zweites Mal ein oder meldet sie fälschlich als liegengeblieben. | XII     |
| 2   | ⚪   | `docs/protokolle/2026-11-26-t-23-voraussetzungen.md:18` | Das Protokoll beschreibt das alte Verhalten: Der lokale Build entfällt, wenn Port 4321 schon belegt ist. Als Protokoll zeichnet es einen damaligen Stand auf und muss deshalb nicht umgeschrieben werden.                                             | Wer das Protokoll als Anleitung liest, baut vorab selbst mit `pnpm build`. Das ist unnötig, schadet aber nicht. Wer will, ergänzt einen Hinweis auf diese Change.                          | XII     |

Checkliste des Agents: Auftrag ✅ · Korrektheit ✅ · Tests ✅ (manueller Nachweis je Port, CI „Webseite (E2E + Lighthouse)“ und `ci-ok` grün auf `e7d4787`) · Eingaben – · Sicherheit ✅ · Datenschutz ✅ · Mensch im Loop ✅ · Zerstörerisches – · Code-Qualität ✅ · Abhängigkeiten – · Fehler ✅ · Doku ❌ (Befund 1).

**Nachtrag:** Befund 1 wird mit PR #131 erledigt: Dort steht die Zeile in der Retro 06 auf „ja (2026-12-18), Change `2026-12-18-e2e-eigener-server`“. Befund 2 bleibt bewusst so (Protokoll eines damaligen Stands).

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-18

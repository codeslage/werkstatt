# Change: Kürzere Reviews nach Klasse

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-18
> Bezug: Constitution 1.2.0, `docs/prozess/code-review.md` · Notfall: nein

## Ziel

Lokale Prüfung spart bei M Kontingent. Bei K und V soll der zweite Prüfer unabhängig urteilen. Der Inhaber erhält vor dem Merge eine kurze Zusammenfassung.

## Änderung

Review-Regeln, Klassen, Modellwahl, Agent, Befehle und Change-Vorlage regeln Reihenfolge und Kurzformat. Governance und Release trennen die Zustimmung im Chat vom Merge durch den Agenten.

## Risiko & Rückweg

Qwen könnte bei M Fehler übersehen. CI bleibt Pflicht. Bei Bedarf die Änderung per Revert zurücknehmen.

## Nachweis

Manuell die Aufrufe für M, K und V sowie die Ausnahme für Veröffentlichungen abgeglichen. Format und Rechtschreibung prüft die CI.

## Modell und Arbeitszeit

GPT-6.3 Astra (Ausweichmodell Opus), Entwurf 13:38–13:39 Uhr, 1 Minute.

## Constitution-Kurzcheck

- IX ✅ Der Inhaber behält die Entscheidung über Veröffentlichungen.
- XII ✅ Befehle und Prozess ändern sich gemeinsam.

## Review 54f630b · ✅ mergebar

- 🔵 Qwen · `CLAUDE.md:32` · „CI und Review-Agent laufen in jeder Klasse“ kann bei M einen zusätzlichen Prüfer auslösen. → Auf das Review nach Klasse verweisen.
  Umsetzung: Verweis ergänzt.
- 🔵 Qwen · `specs/02-architektur.md:248` · Die Tabelle zum Auto-Merge lässt Freigaben und Ausnahmen offen. → Auf die Merge-Regel verweisen.
  Umsetzung: Verweis und Ausnahme ergänzt. M braucht weiterhin keine allgemeine Chat-Freigabe.
- 🟡 Opus 5.5 · `.github/pull_request_template.md:27` · Die PR-Vorlage verlangt weiterhin „Review-Agent `code-reviewer` gelaufen“. Bei M prüft jetzt aber Qwen allein. Bei jedem M-PR ist dieser Haken also falsch oder bleibt offen. → Review nach Klasse mit Modell bestätigen.
  Umsetzung: PR-Vorlage geändert.
- 🔵 Opus 5.5 · `CLAUDE.md:32`, `cwk/files/CLAUDE.md:30` · Wer „CI und Review-Agent“ wörtlich liest, startet bei M zusätzlich `code-reviewer`. → Auf die Review-Regel verweisen.
  Umsetzung: Beide Dateien angepasst.
- 🔵 Opus 5.5 · `docs/prozess/code-review.md:20`, `docs/prozess/aenderungsklassen.md:39` · Wechselt das lokale Modell, müssen alle drei Stellen und alle Repos nachgezogen werden. → Modellkennung zentral pflegen.
  Umsetzung: Nur die persönliche Modellzuordnung nennt die genaue Kennung.

Checkliste 1–12: Qwen ✅ außer 3, 4, 8 (–) · Opus ✅ außer 12 (🟡 behoben), 2, 3, 4, 6, 8, 10, 11 (–).

## Freigabe

Inhaber am 2026-12-18 im Chat.

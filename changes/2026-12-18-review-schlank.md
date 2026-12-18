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

## Review

## Freigabe

Inhaber am 2026-12-18 im Chat.

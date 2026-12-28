# ADR 0020 – Geschützte Vorschau: Cloudflare Pages und Access, Upload vom Rechner des Inhabers

> Status: **Vorgeschlagen** · Stand: 2026-12-27
> Bezug: `specs/11-site-kit/spec.md` (AK-9, AK-16 bis AK-18), `specs/11-site-kit/plan.md`, ADR 0004, ADR 0013, ADR 0015, Constitution VII, VIII, IX

## Kontext

Kunden sollen ihren Entwurf auf dem eigenen Handy sehen, sonst niemand. Echte Kundendaten sollen nicht in Repos oder die CI. Zusätzliche laufende Kosten sind ausgeschlossen (AK-16).

## Optionen

|                  | Pages und Access                          | Eigener Server in der EU            | Gemeinsames Passwort |
| ---------------- | ----------------------------------------- | ----------------------------------- | -------------------- |
| Kosten           | 0 €                                       | Server kostet monatlich             | 0 €                  |
| Entzug je Person | ja                                        | ja, mit eigenem Login               | nein                 |
| Aufwand          | Muster vom internen Docs-Portal vorhanden | Server, Login, Mailversand, Updates | eigener Code         |
| Verarbeitung     | auch USA; AVV und Data Privacy Framework  | EU möglich                          | je nach Hosting      |

## Entscheidung

- Je Kundenseite ein eigenes Pages-Projekt und eine eigene Access-Anwendung mit eigener Mail-Liste. Adressen heißen neutral `vorschau-a.codeslage.de` und `vorschau-b.codeslage.de`.
- Geschützt sind Domain, `pages.dev`-Adresse und jede Adresse alter Stände. Anmeldung per Einmal-Code, Sitzung 7 Tage.
- **Zwei Schranken:** Access vor dem Projekt und zusätzlich eine feste Pages Function in jedem Stand, die das signierte Access-Token prüft. So bleibt ein Stand auch dann gesperrt, wenn eine Access-Regel fehlt.
- **Der Upload ist die Freigabe.** Neue Stände bleiben auf dem Rechner des Inhabers. Nur der Inhaber führt das Upload-Werkzeug aus. Es friert den Stand ein und verlangt die Eingabe seiner Prüfsumme. Was nicht freigegeben ist, liegt nicht bei Cloudflare.
- Der Upload kommt nicht aus der CI, damit echte Angaben dort nie ankommen.

## Folgen

- Constitution 1.4.0 (Artikel VIII) ist Voraussetzung. Dienst, AVV, Grundlage und Löschfristen stehen vor dem ersten Kundenzugang in `docs/dsgvo.md`.
- Entzug braucht zwei Schritte: Adresse aus der Liste nehmen und die Sitzung beenden. Beides steht im Runbook und wird mit einer Test-Adresse geprüft.
- Das Löschen einer Vorschau entfernt das ganze Projekt samt alten Ständen. Es ist zerstörerisch und braucht jedes Mal die Freigabe des Inhabers (Artikel V).
- Neuer Token mit „Cloudflare Pages: Edit“ und nur lesend „Access: Apps“ und „Access: Policies“, weil das Upload-Werkzeug die Access-Regel vorher prüft. „Pages: Edit“ reicht auch, um einen offen erreichbaren Stand sofort zu löschen. Er liegt nur im Schlüsselbund des Inhabers, mit Freigabe bei jeder Nutzung. Kann das Werkzeug die Regel nicht lesen, bricht es ab. Wie in ADR 0015 gelten die Rechte für das ganze Konto.

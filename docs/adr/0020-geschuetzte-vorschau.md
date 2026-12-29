# ADR 0020 – Geschützte Vorschau: Cloudflare Pages und Access, Upload vom Rechner des Inhabers

> Status: **Vorgeschlagen** · Stand: 2026-12-29 (eigener Name der Adresse möglich)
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

- Je Kundenseite ein eigenes Pages-Projekt und eine eigene Access-Anwendung mit eigener Mail-Liste. Adressen heißen neutral `vorschau-a.codeslage.de` und `vorschau-b.codeslage.de`. Der Inhaber kann je Kennung einen eigenen Namen `vorschau-<name>` setzen; er steht nur im privaten Ordner, ist aber über DNS und Zertifikatslisten öffentlich sichtbar.
- Geschützt sind Domain, `pages.dev`-Adresse und jede Adresse alter Stände. Anmeldung per Einmal-Code, Sitzung 7 Tage.
- **Eine Schranke:** Nur Access schützt den Entwurf. Eine zweite Prüfung in jedem Stand wäre für zwei kleine Pilotseiten zu viel Aufwand. Das Restrisiko einer falsch eingestellten Regel hat der Inhaber am 2026-12-28 akzeptiert; vor bezahlten Aufträgen wird neu entschieden.
- **Der Upload ist die Freigabe.** Nur der Inhaber führt das Upload-Skript aus. Es prüft vorher und nachher, dass ohne Anmeldung nichts abrufbar ist. Was nicht freigegeben ist, liegt nicht bei Cloudflare.
- Der Upload kommt nicht aus der CI, damit echte Angaben dort nie ankommen.

## Folgen

- Constitution 1.4.0 (Artikel VIII) ist Voraussetzung. Dienst, AVV, Grundlage und Löschfristen stehen vor dem ersten Kundenzugang in `docs/dsgvo.md`.
- Entzug braucht zwei Schritte: Adresse aus der Liste nehmen und die Sitzung beenden. Beides steht im Runbook und wird mit einer Test-Adresse geprüft.
- Das Löschen einer Vorschau entfernt das ganze Projekt samt alten Ständen. Es ist zerstörerisch und braucht jedes Mal die Freigabe des Inhabers (Artikel V).
- Neuer Token nur mit „Cloudflare Pages: Edit“. Er liegt im Schlüsselbund des Inhabers. Wie in ADR 0015 gelten die Rechte für das ganze Konto.

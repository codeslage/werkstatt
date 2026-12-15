# ADR 0018 – Firmen-Betriebssystem: Google Workspace als Arbeitsplatz, eigene Datenbank als Gedächtnis, MCP als Bedienung

> Status: **Vorgeschlagen** · Stand: 2026-12-15 (Reihenfolge, Kosten mit Preisen, Anthropic-Tarif); 2026-12-14
> Bezug: `specs/01-vision.md` (Ergänzung „Firmen-Betriebssystem“), `specs/02-architektur.md` (A6, A8, A9), `specs/03-roadmap.md`, ADR 0009, Constitution VII, VIII, IX, XI, XIII

## Kontext

codeslage soll sich selbst mit KI betreiben: Angebote, Termine, Content, Kontaktpflege und später Rechnungen. Jede dieser Fähigkeiten wird eine eigene App aus der Projekt-Vorlage (Phase 1.5). Damit aus den Apps keine Insellösungen werden, brauchen sie einen gemeinsamen Ort für Kommunikation und Dokumente, einen gemeinsamen Ort für strukturierte Firmendaten und einen gemeinsamen Weg, wie Inhaber und KI sie bedienen.

Google Workspace ist bereits vorhanden und bezahlt (Mail, Kalender, Chat, Drive, Docs, Login). Es eignet sich gut für Kommunikation und Dokumente, aber schlecht für strukturierte Daten: Tabellen ohne Beziehungen und ohne Schema-Prüfung (Artikel VII), API-Kontingente, und die Speicherregion der Daten lässt sich erst in höheren Editionen auf die EU festlegen (Artikel VIII).

## Optionen

| Frage               | Gewählt                                                                                                                  | Verworfen                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Arbeitsplatz        | Google Workspace: Login, Mail, Kalender, Chat, Dokumente und Ablage                                                      | eigene Tools selbst hosten (Outline, Plane, Twenty): Wartung und RAM ohne Mehrwert, solange nichts fehlt                          |
| Strukturierte Daten | eine kleine eigene PostgreSQL-Datenbank in der EU (Kontakte, Leads, Angebote, Status, Freigaben), `packages/db`          | Google Sheets als Datenbank (keine Beziehungen, kein Schema, Kontingente); je App eine eigene Datenbank (Daten doppelt, Abgleich) |
| Verbindung der Apps | gemeinsame Datenbank und Ereignisse aus Workspace (Benachrichtigungen per Webhook), die Apps reagieren darauf            | eigener Event-Bus oder Message-Queue (für eine Person und wenige Apps zu groß, Artikel XI)                                        |
| Bedienung           | jede App bietet neben ihrer Oberfläche eine MCP-Schnittstelle; Claude bedient Workspace und Apps im Auftrag des Inhabers | nur eigene Oberflächen je App (der Inhaber müsste zwischen Apps wechseln); Automatisierung ohne Mensch (gegen Artikel IX)         |

## Entscheidung

Wie in der Spalte „Gewählt“:

1. **Arbeitsplatz = Google Workspace.** Apps melden sich per Google an. Dokumente (z. B. Angebote) entstehen als Google Docs, Termine im Kalender, Mails über Gmail.
2. **Gedächtnis = eigene PostgreSQL-Datenbank.** Sie ist die einzige Quelle für strukturierte Firmendaten. Einträge verweisen auf Workspace-Objekte (Mail, Termin, Dokument) über deren IDs, statt deren Inhalt zu kopieren. Eingaben werden an der Grenze gegen ein Schema geprüft.
3. **Verbindung = Datenbank plus Ereignisse.** Apps lesen und schreiben die gemeinsame Datenbank über `packages/db`. Änderungen in Workspace (z. B. „Termin gebucht“) kommen per Webhook an.
4. **Bedienung = Mensch über Claude.** Jede App bietet eine MCP-Schnittstelle. Claude erstellt Entwürfe und bereitet Aktionen vor; was nach außen geht (Mail, Angebot, Post, Rechnung), gibt der Inhaber frei (Artikel IX).

## Folgen

- **Die Datenbank braucht einen Server, sobald etwas live geht.** Phase B (Pakete, Schema) kann lokal mit Docker Compose beginnen (A2). Phase S kommt spätestens vor der ersten App, die live geht, und ist nicht mehr „bei Bedarf“ (ADR 0009 bleibt im Grundsatz gültig: gebaut wird, sobald es gebraucht wird, und das ist jetzt absehbar). Backups mit getestetem Restore gelten ab dem ersten echten Datensatz (Artikel X).
- **Gemeinsame Pakete** entstehen vor den Apps: `packages/db` (Schema, Migrationen), `packages/auth` (Google-Login), ein Paket für KI-Aufrufe mit Kostenlimit und Protokoll (Artikel IX) und ein Grundgerüst für MCP-Schnittstellen. Sie sind ohne codeslage-spezifische Annahmen gebaut (Artikel XIII).
- **Datenschutz:** Google Workspace und die Datenbank stehen in `docs/dsgvo.md`. Ob für Workspace eine Edition mit EU-Datenregion nötig ist, klärt die Spec der Phase „Betriebssystem“ (offene Frage in der Roadmap). Bis echte Daten Dritter durch Claude laufen, bleibt es bei Pro: Die Apps arbeiten mit Test- und eigenen Daten. Spätestens mit der ersten echten Anfrage verlangt die Regel in `docs/dsgvo.md` einen kommerziellen Anthropic-Tarif mit DPA. Die API fällt unter die Commercial Terms, in die der DPA einbezogen ist; ob Team darunterfällt, ist noch zu prüfen (offene Frage in der Roadmap).
- **Kosten (Preise Stand 2026-12-15, Quellen in der Roadmap, Frage 8):** Die laufenden Kosten liegen ab 2027-02-18 ohne Server bei ≈ 26,52 €/Monat (`docs/kosten.md`). Dazu kommen der Server (Hetzner CX33 8,99 € netto, ≈ 10,70 € brutto im Monat, derzeit nicht bestellbar), falls eine EU-Datenregion nötig ist Business Standard statt Starter (+5,50 € im Jahresvertrag, ≈ +8,10 € flexibel) und die Claude API mit hartem Monatslimit. Ohne API ergibt das ≈ 42,72 € bis ≈ 45,32 €/Monat. Vorschlag: Budget ~45 €/Monat ab dem Server, mehr nur mit Einnahmen; ob Jahresvertrag oder EU-Datenregion erst später, ist zu entscheiden. Anthropic Team (mindestens 2 Plätze) passt nicht hinein. Server und Backups erscheinen in `docs/kosten.md`, sobald sie bestellt sind.
- **Grenze:** Ein Ausfall der Datenbank legt alle Apps lahm, die sie nutzen. Das ist für eine Person ohne SLA akzeptabel (Vision, Nicht-Ziele).

# 01 – Vision

> Status: **Entwurf** – wartet auf Freigabe
> Stand: 2026-12-15 (Kontakt-Assistent statt Akquise-Entwürfe, LinkedIn führend, danach Instagram und YouTube, Budget-Vorschlag, keine bezahlte Werbung); 2026-12-14 (Firmen-Betriebssystem, ADR 0018); 2026-11-18 (Rechner: Mac)
> Bezug: `CONSTITUTION.md` (v1.1.0), `docs/adr/0018-firmen-betriebssystem.md`

## Ziel

codeslage ist (vorerst) ein **Lern- und Portfolio-Projekt** mit dem Anspruch, wie ein echter IT-Dienstleister für Startups zu arbeiten. Das eigene Setup ist das Schaufenster: Alles, was codeslage Kunden später anbieten will, wird zuerst an sich selbst gebaut, betrieben und öffentlich dokumentiert.

Der Kern des Schaufensters ist **KI-getriebene Automatisierung von Geschäftsprozessen** – nicht das bloße Betreiben fertiger Tools.

> Leit-User-Story: _Als Inhaber von codeslage möchte ich, dass für eine eingehende Kundenanfrage automatisch ein Angebotsentwurf erstellt wird, damit ich ihn nur noch prüfen, anpassen und freigeben muss._

## Rahmenbedingungen

| Thema        | Festlegung                                                                                                                                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rechtsform   | Hobby, kein Gewerbe angemeldet, keine Rechnungen bis zur Anmeldung einer Tätigkeit                                                                                                                                                          |
| Zeit         | bis zu ~20 h/Woche                                                                                                                                                                                                                          |
| Budget       | ~30 €/Monat gesamt (inkl. Google Workspace, Domain, Claude-Abo), solange kein Server läuft. **Vorschlag, bis der Inhaber im PR freigibt:** ~45 €/Monat, sobald der Server kommt; mehr als 45 € nur mit Einnahmen (`03-roadmap.md`, Frage 8) |
| Markt        | DACH, Webseite zunächst Deutsch                                                                                                                                                                                                             |
| Nutzer       | zunächst nur der Inhaber; später Mitarbeitende/Freelancer; Friendly User geben Feedback (zahlen nicht)                                                                                                                                      |
| Projekte     | eigene Projekte und PoCs als separate GitHub-Repos, gehostet auf der codeslage-Infrastruktur, Doku zentral                                                                                                                                  |
| Werbekanäle  | Webseite + Case Studies, LinkedIn (führender Kanal), später Instagram und YouTube (kurze Hochkant-Videos, geplant), Talk/Pitch („Wie schnell ist KI-getriebene Entwicklung wirklich?“), Podcast mit einem Kollegen (geplant)                |
| Domain       | `codeslage.de`                                                                                                                                                                                                                              |
| Konten       | Google Workspace (Mail, Kalender, Chat, Docs, Drive, Login), GitHub                                                                                                                                                                         |
| Arbeitsweise | 100 % KI-getrieben, spec-driven (Spec → Plan → Umsetzung → Tests)                                                                                                                                                                           |
| Rechner      | Mac (seit 2026-11-18, auch für iOS); vorher Windows                                                                                                                                                                                         |

## Firmen-Betriebssystem

codeslage betreibt sich selbst KI-getrieben: Angebote, Termine, Content, Kontaktpflege und später Rechnungen. Die Reihenfolge ist **erst das Betriebssystem, dann der Inhalt**. So werden die Fähigkeiten keine Insellösungen, und jede neue App baut auf denselben Teilen auf (ADR 0018).

**Das Betriebssystem** besteht aus:

- der **Projekt-Plattform** aus Phase 1.5 (Vorlage, Constitution-Sync, Docs-Portal),
- **gemeinsamen Paketen:** `db` (Schema, Migrationen), `auth` (Google-Login), KI-Aufruf mit Kostenlimit und Protokoll, Grundgerüst für MCP-Schnittstellen,
- der **Workspace-Anbindung:** Google Workspace ist der Arbeitsplatz (Mail, Kalender, Chat, Dokumente, Login); Ereignisse wie „Termin gebucht“ kommen per Webhook an,
- dem **Server mit Datenbank:** eine kleine eigene PostgreSQL-Datenbank in der EU ist das Gedächtnis für strukturierte Firmendaten (Phase S). Bis eine App live geht, läuft sie lokal (A2).

Bedient wird alles vom Inhaber über Claude: Jede App bietet neben ihrer Oberfläche eine MCP-Schnittstelle. Claude erstellt Entwürfe und bereitet Aktionen vor, was nach außen geht, gibt der Inhaber frei.

**Der Inhalt** sind die Use Cases, jeder als **eigene App** aus der Projekt-Vorlage. Ausnahme sind Instagram und YouTube: Sie erweitern die Content-Pipeline (Vorhaben 09) in `werkstatt`, sobald diese für LinkedIn fertig ist. Die App-Landkarte zeigt die geplanten Apps. Repo-Namen und Sichtbarkeit sind Vorschläge, festgelegt werden sie in der Spec der jeweiligen App.

| App                          | Zweck                                                                                                                                                                                                                                                                                                                                                                                  | Repo (Vorschlag)                                                                                             | Öffentlich/privat                                             | Voraussetzung                                                                                                              |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Angebote                     | Anfrage → Angebotsentwurf → Freigabe durch den Inhaber (Leit-User-Story)                                                                                                                                                                                                                                                                                                               | `codeslage/angebote`                                                                                         | öffentlich; Preise und Prompts mit Geschäftslogik privat (A1) | Betriebssystem, Phase S                                                                                                    |
| Kalender-Assistent           | Termin gebucht → Anfrage anlegen und Gespräch vorbereiten                                                                                                                                                                                                                                                                                                                              | `codeslage/kalender`                                                                                         | öffentlich                                                    | Betriebssystem, Workspace-Anbindung                                                                                        |
| Content (Instagram, YouTube) | LinkedIn ist zunächst der führende Kanal: Vorhaben 09 wird erst für LinkedIn fertig gebaut (API wie dort). Danach kommen Instagram und YouTube dazu, weil Entscheider von Startups und KMU dort unterwegs sind. Gemeinsames Format: ein kurzes Hochkant-Video als Reel, Short und nativ auf LinkedIn. Die KI hilft bei Idee, Skript, Untertiteln und Texten, aufnehmen tut der Inhaber | `werkstatt` (eigene Erweiterung von Vorhaben 09 mit eigener Spec-Ergänzung, nach dem Abschluss für LinkedIn) | wie Vorhaben 09 (ADR 0016)                                    | Vorhaben 09 abgeschlossen, Konten mit Zugang zu den offiziellen APIs von Instagram und YouTube                             |
| Kontakt-Assistent (warm)     | merkt sich, wer auf Inhalte reagiert hat, wen der Inhaber bei Meetups oder Talks getroffen hat und wer Friendly User ist; erinnert ans Nachfassen und entwirft Nachrichten an Leute, die den Inhaber schon kennen. Der Inhaber versendet selbst                                                                                                                                        | `codeslage/kontakte`                                                                                         | privat (Kontaktdaten und Beziehungen)                         | Betriebssystem; Quellen: Mails mit LinkedIn-Benachrichtigungen im eigenen Gmail, offizielle APIs von Instagram und YouTube |
| Rechnungen                   | Rechnungen über ein Buchhaltungstool per API (Lexware Office oder sevDesk), Anzeige z. B. im Portal                                                                                                                                                                                                                                                                                    | `codeslage/rechnungen`                                                                                       | offen, in der Spec                                            | Anmeldung einer Tätigkeit, Buchhaltungstool mit API-Zugang                                                                 |

LinkedIn bietet für Privatprofile nur eine API zum Veröffentlichen. Reaktionen und Kommentare lassen sich nur über eine Partner-Schnittstelle lesen, und Scraping verstößt gegen die Nutzungsbedingungen. Deshalb liest der Kontakt-Assistent LinkedIn nur über die Benachrichtigungen per Mail im eigenen Postfach.

## Was Erfolg bedeutet (in 6–12 Monaten)

1. **Eigene Infrastruktur läuft** reproduzierbar per IaC, gehärtet, mit getestetem Backup-Restore.
2. **Webseite `codeslage.de` ist live** mit Leistungen, Kontaktformular und mindestens einer Case Study („So haben wir unsere Infrastruktur gebaut“).
3. **Mindestens ein KI-Automations-Workflow läuft produktiv** (Anfrage → Angebotsentwurf → menschliche Prüfung).
4. **Demo-Kundenportal** zeigt, was ein Kunde sehen würde – öffentlich erreichbar, mit geschütztem „Premium“-Bereich.
5. **Projekt-Plattform steht:** Ein neues Projekt startet aus einer Vorlage, ist per Git-Push als PoC unter `<projekt>.poc.codeslage.de` erreichbar, und seine Doku erscheint automatisch im zentralen Wiki.
6. **Interesse wird messbar:** Klicks/Anfragen über die Demo zeigen, ob ein Nerv getroffen wird (datenschutzfreundliche Analytics).
7. **Mehrere Friendly User** haben Feedback gegeben.
8. **Betriebssystem steht:** Die gemeinsamen Pakete, die Workspace-Anbindung und das MCP-Grundgerüst laufen mit der eigenen Datenbank auf dem Server (lokal in Phase B, auf dem Server mit Phase S). Eine neue App aus der Vorlage nutzt sie ohne Umbau, und der Inhaber bedient sie über Claude.

## Nicht-Ziele (vorerst)

- Keine echten Rechnungen, keine Buchhaltung, solange keine Tätigkeit angemeldet ist
- Kein Kunden-SLA, keine Hochverfügbarkeit (ein Server reicht, Ausfälle sind akzeptabel, Datenverlust nicht)
- Keine Mobile Apps vor Phase „Später“
- Kein Company OS auf Vorrat: Fähigkeiten entstehen nacheinander als eigene Apps, keine fertigen Tools, bevor sie gebraucht werden
- Keine Kaltakquise, weder automatisch noch von Hand: Der Kontakt-Assistent entwirft nur Nachrichten an Leute, die den Inhaber schon kennen, und der Inhaber versendet selbst (Artikel IX). Über welchen Kanal und mit welcher Einwilligung, ist offen (`03-roadmap.md`, Frage 7)
- Keine bezahlte Werbung, solange es dafür kein Budget gibt

## Prinzipien

- **Schaufenster first:** Jede Entscheidung wird so dokumentiert, dass sie als Case Study taugt.
- **Wiederverwendbar:** Bausteine (Auth, DB, UI, Automationen, Infra-Module) sollen in Kundenprojekte übertragbar sein.
- **Mensch im Loop:** KI erstellt Entwürfe, ein Mensch gibt frei. Nichts geht automatisch an Kunden raus.
- **Klein anfangen, nach Bedarf wachsen:** Ein Tool erst hosten, wenn es vermisst wird.
- **Günstig & EU:** Daten in der EU, Budget im Blick.

## Akzeptanzkriterien für diese Spec

- [ ] Inhaber bestätigt Ziel, Rahmenbedingungen, Erfolgskriterien und Nicht-Ziele.
- [ ] Inhaber bestätigt das Firmen-Betriebssystem und die App-Landkarte.

## Constitution-Check

| Artikel                          | Bewertung | Anmerkung                                                                                                                         |
| -------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| I Spec zuerst                    | ✅        | Vision vor allem anderen                                                                                                          |
| II Tests beweisen die Spec       | –         | Erfolgskriterien werden in den Phasen-Specs testbar gemacht                                                                       |
| III Kleine Schritte              | ✅        | Phasen statt Big Bang                                                                                                             |
| IV Fragen statt raten            | ✅        | aus dem Interview abgeleitet, Rest als offene Fragen                                                                              |
| V Keine zerstörerischen Aktionen | –         |                                                                                                                                   |
| VI Secrets nie ins Repo          | –         |                                                                                                                                   |
| VII Sicher als Standard          | –         | → `02-architektur.md`                                                                                                             |
| VIII Datenschutz & EU            | ✅        | „Günstig & EU“ als Prinzip; eigene Datenbank in der EU; EU-Datenregion für Workspace offen (Roadmap)                              |
| IX Mensch im Loop                | ✅        | Leit-User-Story mit Prüfung durch den Inhaber; Bedienung über Claude mit Freigabe; Nachrichten nur als Entwurf, keine Kaltakquise |
| X Reproduzierbar                 | –         | → `02-architektur.md`                                                                                                             |
| XI Einfach vor vollständig       | ✅        | Nicht-Ziele, Tools nur nach Bedarf; Apps nacheinander statt auf Vorrat                                                            |
| XII Offen dokumentieren          | ✅        | Schaufenster-Prinzip, Talk, Podcast                                                                                               |
| XIII Wiederverwendbar            | ✅        | als Prinzip verankert; gemeinsame Pakete des Betriebssystems                                                                      |
| XIV Messen statt schätzen        | ✅        | Interesse messbar, Soll/Ist in der Roadmap                                                                                        |
| XV Kein unnötiger Code           | –         | Grundlagen-Dokument, kein Code                                                                                                    |
| XVI Fehler sind sichtbar         | –         | Grundlagen-Dokument                                                                                                               |

## Offene Fragen

1. **Analytics:** Plausible (gehostet, ~9 €/Monat – sprengt Budget) vs. Umami selbst gehostet (kostenlos) vs. Cloudflare Web Analytics (kostenlos, cookielos)? → Vorschlag: Cloudflare Web Analytics zum Start.
2. **Positionierung:** Gibt es eine Nische (z. B. „KI-Automatisierung für Startups“) oder bleibt es breit bei Beratung + Custom Software?
3. **Rechnungen später:** siehe Empfehlung in `02-architektur.md` → _Später: Rechnungen_.

# 03 – Roadmap

> Status: **Entwurf** – wartet auf Freigabe
> Stand: 2026-12-16 (Vorhaben Kit modellagnostisch, Spec `specs/10-kit-modellagnostisch/`, nachrangig zu Phase B); 2026-12-15 (Phase B lokal vor Phase S, Phase S vor der ersten App, die live geht; Kontakt-Assistent statt Akquise-Entwürfe; LinkedIn führend, Instagram und YouTube als spätere Erweiterung von 09; offene Fragen 7–10; „Fertig, wenn“ für B und S getrennt); 2026-12-14 (Firmen-Betriebssystem, ADR 0018: Phase S als Nächstes nach Phase 1.5, neue Phase B – Betriebssystem, danach die Apps; Rechnungen aus „Später“ in die App-Liste); 2026-12-05 (Phase 2.5 Content-Pipeline, Spec `specs/09-content-pipeline/` geklärt, gleichrangig zur Quiz-Plattform); 2026-11-27 (Vorhaben Quiz-Plattform im eigenen Repo `codeslage/quiz`, Spec freigegeben am 2026-11-26, Bau nach Phase 2); 2026-11-19 (Start Phase 2, Spec `specs/06-webseite/`; Frage 3 beantwortet, Kit-Sync; Start Phase 1.5, Spec `specs/05-projekt-plattform/`; Ist und Ende für Phase 1: Abnahme 2026-11-18, Retro 2026-11-19); 2026-11-05 (Server erst bei Bedarf, ADR 0009; Webseite zuerst als Klick-Dummy auf Cloudflare Pages)
> Bezug: `CONSTITUTION.md` (v1.1.0), `01-vision.md`, `02-architektur.md`, `docs/adr/0018-firmen-betriebssystem.md`

## Ziel

Reihenfolge und Zuschnitt der Phasen so, dass möglichst früh etwas Sichtbares live ist und jede Phase für sich als Case Study taugt. Jede Phase bekommt **vor** der Umsetzung eine eigene Spec mit Akzeptanzkriterien und Tests.

## Reihenfolge

Erst das Betriebssystem, dann der Inhalt (`01-vision.md`, Abschnitt „Firmen-Betriebssystem“):

1. **Phase 1.5 – Projekt-Plattform** abschließen.
2. **Phase B – Betriebssystem:** gemeinsame Pakete, Workspace-Anbindung, MCP-Grundgerüst. Sie kann lokal beginnen (Docker Compose, A2).
3. **Phase S – Server & Betrieb** spätestens vor der ersten App, die live geht, also vor Phase 3. Sie ist Voraussetzung und nicht mehr „bei Bedarf“: Die gemeinsame Datenbank braucht den Server, sobald etwas live geht (ADR 0018). Phase S kann parallel zu Phase B laufen.
4. **Die Apps**, jede aus der Projekt-Vorlage: Phase 3 Angebote (erste App), Kalender-Assistent, Kontakt-Assistent, Rechnungen (bedingt). Dazwischen Instagram und YouTube als Erweiterung von Phase 2.5 in `werkstatt`, sobald Vorhaben 09 für LinkedIn fertig ist.
5. **Phase 4 – Demo-Kundenportal** als `apps/portal` im Monorepo (unverändert).

Phase 2.5 (Content-Pipeline) und das Vorhaben Quiz-Plattform laufen unverändert weiter. Das Vorhaben Kit modellagnostisch ist nachrangig zu Phase B (Entscheidung des Inhabers vom 2026-12-16).

## Soll/Ist – die Wette 🏁

Claude hat konservativ geschätzt (bei ~20 h/Woche). Der Inhaber wettet, dass es schneller geht. Wir halten die echten Zeiten fest, und die Abweichung wird selbst Teil der Case Study („Wie schnell ist KI-getriebene Entwicklung wirklich?“). Daraus entstehen später ein **Talk/Pitch** und Podcast-Folgen.

| Phase                                | Soll (Claude)                                                                               | Ist                                                                                                                           | Start      | Ende       |
| ------------------------------------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| 0 – Discovery                        | –                                                                                           |                                                                                                                               | 2026-11-04 |            |
| 1 – Fundament (lokal)                | **2–3 Wochen** (≈ 50 h laut `tasks.md`; zuvor ~1 Woche, ursprünglich 1–2 Wochen mit Server) | **≈ 14,4 h** in 2 Wochen nebenbei (7 Arbeitstage; Retro `specs/04-fundament/retro.md`)                                        | 2026-11-05 | 2026-11-19 |
| 1.5 – Projekt-Plattform              | **~3 Wochen** (≈ 58 h laut `tasks.md`; zuvor ~1 Woche)                                      |                                                                                                                               | 2026-11-19 |            |
| 2 – Webseite (Klick-Dummy)           | 1–2 Wochen (≈ 35,75 h laut `tasks.md`; vorher 2–3 Wochen mit Formular und Coolify)          | **≈ 12,0 h** in 9 Tagen nebenbei (6 Arbeitstage), davon 5,8 h Arbeit und 6,2 h Wartezeit (Retro `specs/06-webseite/retro.md`) | 2026-11-19 | 2026-11-27 |
| 2.5 – Content-Pipeline               | ≈ 42 h laut `tasks.md`                                                                      |                                                                                                                               | 2026-11-25 |            |
| B – Betriebssystem                   | nach Spec                                                                                   |                                                                                                                               |            |            |
| S – Server & Betrieb                 | ~1 Woche                                                                                    |                                                                                                                               |            |            |
| 3 – Angebote (erste App)             | 2–4 Wochen                                                                                  |                                                                                                                               |            |            |
| App Kalender-Assistent               | nach Spec                                                                                   |                                                                                                                               |            |            |
| Erweiterung 2.5 – Instagram, YouTube | nach Spec                                                                                   |                                                                                                                               |            |            |
| App Kontakt-Assistent                | nach Spec                                                                                   |                                                                                                                               |            |            |
| App Rechnungen (bedingt)             | nach Spec                                                                                   |                                                                                                                               |            |            |
| 4 – Demo-Kundenportal                | 3–4 Wochen                                                                                  |                                                                                                                               |            |            |
| Quiz-Plattform (`codeslage/quiz`)    | nach dem Plan                                                                               |                                                                                                                               | 2026-11-26 |            |
| Kit modellagnostisch (Vorhaben 10)   | nach dem Plan                                                                               |                                                                                                                               |

Die Soll-Werte für Phase 1 und 2 wurden am 2026-11-05 wegen des geänderten Umfangs angepasst; die ursprünglichen Werte stehen in Klammern. Phase 1 wurde vor dem Start ein zweites Mal korrigiert: Die Summe der Tasks (≈ 50 h) passte nicht zur Schätzung „~1 Woche“. Der Inhaber wettet ausdrücklich dagegen. Phase 1.5 wurde am 2026-11-20 nach der Analyse genauso korrigiert: Die Summe der 47 Tasks (58,25 h) passte nicht zu „~1 Woche“ (Entscheidung des Inhabers).

## Phasen

### Phase 0 – Discovery (diese Specs)

- `01-vision.md`, `02-architektur.md`, `03-roadmap.md`
- **Fertig, wenn:** alle drei Specs freigegeben sind.

### Phase 1 – Fundament (lokal)

Spec-Ordner: `specs/04-fundament/`

- Leitsatz: **Wir bauen erst, wenn wir es brauchen.** Kein Server, solange nichts dauerhaft öffentlich mit Server-Anteil laufen muss (ADR 0009).
- GitHub-Organisation + Monorepo-Gerüst (pnpm, `packages/config`, `CLAUDE.md`, `.gitattributes`, `.env.example`)
- CI: Lint, Typecheck, Tests, Code-Qualität, Secret- und Öffentlich-Scan, Spec-Check, `tofu fmt`/`validate`/`plan`
- OpenTofu: Cloudflare-Zone **mit importierten Google-Mail-Records**, State-Backend mit Verschlüsselung
- Lokale Umgebung mit Docker Compose (Test-App + Postgres mit Seed-Daten); jedes Image wird in der CI gebaut und gestartet
- **Fertig, wenn:** die CI die Constitution durchsetzt, Google-Mail nach dem DNS-Umzug weiter funktioniert, die lokale Umgebung auf einem frischen Rechner mit einem Befehl startet und die laufenden Kosten bei 0 € liegen.

### Phase 1.5 – Projekt-Plattform

Spec-Ordner: `specs/05-projekt-plattform/`

- Projekt-Vorlage `codeslage/project-template` (CONSTITUTION.md, CLAUDE.md, specs mit Vorlage, docs, CI, PR-Template, Dockerfile)
- Constitution-Sync: Änderungen am CodeslageWerkzeugKasten (CWK: Constitution, Prozesse, Vorlagen, Befehle, CI-Bausteine) erzeugen automatisch PRs in allen Projekt-Repos
- Zentrales Docs-Portal `docs.codeslage.de` als statische Seite auf Cloudflare Pages, das die `docs/` aller Repos einsammelt (öffentliche Bereiche; interne Bereiche hinter Cloudflare Access)
- ~~Erste eigene Projekte in die Org übernehmen~~ entfällt, es gibt noch keine (Spec 05, Frage 1)
- PoC-Hosting (Domains, Coolify-Deploy je Projekt, Access für Friendly User) → Phase S
- **Fertig, wenn:** ein neues Projekt aus der Vorlage mit grüner CI startet und seine Doku im Docs-Portal erscheint.

### Phase 2 – Webseite (Klick-Dummy)

Spec-Ordner: `specs/06-webseite/`

- `apps/web` als statische Seite auf **Cloudflare Pages** (kostenlos): Startseite, Leistungen, Projekte/Referenzen, Über mich, Kontakt
- Ziel: herausfinden, ob die Seite Besucher und Klicks bekommt, bevor wir Geld in Betrieb stecken
- Kontakt zunächst ohne eigenes Backend (z. B. Mail-Link); das Formular mit Speicherung kommt mit Phase 3
- Impressum, Datenschutz, Cloudflare Web Analytics (cookielos)
- Erste Case Study: „Wir bauen erst, wenn wir es brauchen“
- **Fertig, wenn:** die Seite auf `codeslage.de` live ist, Lighthouse ≥ 90, Web Analytics Besuche zählt und Aufrufe der Kontaktseite als Kontakt-Interesse ausweist (Spec 06, Frage 8) und die E2E-Tests in der CI grün sind.

### Phase 2.5 – Content-Pipeline

Spec-Ordner: `specs/09-content-pipeline/`

- KI-Entwürfe für LinkedIn-Posts in der Stimme des Inhabers aus dem öffentlichen Werkstatt-Material, mit Interview, Redaktionskonferenz aus KI-Rollen mit Veto und Lernschleife
- Entwürfe intern bis zum Post, Abnahme per Merge nur durch den Inhaber, Veröffentlichung zeitgesteuert ohne Server; danach Ablage der Entstehung in `werkstatt`
- Gleichrangig zur Quiz-Plattform (Entscheidung des Inhabers, Spec 09, Frage 2)
- LinkedIn ist zunächst der führende Kanal: Vorhaben 09 wird erst für LinkedIn fertig gebaut (Entscheidung des Inhabers, 2026-12-15); weitere Kanäle folgen als eigene Erweiterung
- **Fertig, wenn:** die Akzeptanzkriterien der Spec nachgewiesen sind und ein echter Post die ganze Kette durchlaufen hat (AK-22).

### Phase B – Betriebssystem

Spec-Ordner: wird bei Anlage nummeriert

- Gemeinsame Pakete ohne codeslage-spezifische Annahmen (Artikel XIII): `packages/db` (Schema, Migrationen, gemeinsame Tabellen wie Kontakte, Leads, Angebote, Freigaben), `packages/auth` (Google-Login), ein Paket für KI-Aufrufe mit Kostenlimit und Protokoll, ein Grundgerüst für MCP-Schnittstellen
- Beginnt lokal (Docker Compose mit Postgres, A2); auf den Server zieht es mit Phase S
- Workspace-Anbindung: Google-Login für die Apps, Zugriff auf Mail, Kalender und Dokumente, Ereignisse per Webhook (Annahme: Webhooks brauchen eine öffentlich erreichbare HTTPS-Adresse; lokal nur mit Tunnel oder erst mit Phase S durchgängig testbar)
- Google Workspace und die Datenbank in `docs/dsgvo.md`, Server und Backups in `docs/kosten.md`
- **Fertig, wenn:** die Akzeptanzkriterien der Spec lokal nachgewiesen sind: eine neue App aus der Vorlage nutzt die Pakete ohne Umbau und lässt sich über Claude bedienen. Der Betrieb auf dem Server gehört zu Phase S (Erfolgskriterium 8 in `01-vision.md` ist mit beiden Phasen erfüllt).

### Phase S – Server & Betrieb

Spec-Ordner: wird bei Anlage nummeriert

- **Auslöser:** spätestens vor der ersten App, die live geht (Phase 3); kann parallel zu Phase B laufen. Die gemeinsame Datenbank des Betriebssystems braucht dann einen Server (ADR 0018); damit ist der Bedarf aus ADR 0009 jetzt absehbar. Zuvor galt: spätestens vor der ersten echten Kunden-Demo (siehe `04-fundament/spec.md`, offene Frage 7).
- Übernimmt die verschobenen AKs aus `04-fundament` (AK-6 bis AK-13, AK-19 bis AK-23)
- Anbieter nach den dann gültigen Preisen und der Verfügbarkeit wählen (ADR 0001 vertagt); Probe-Aufbau auf Stundenbasis vor dem ersten Einsatz
- Server per OpenTofu, Härtung, privates Admin-Netz, Coolify, PostgreSQL, Umgebungen int/prod, Backups mit getestetem Restore, Alarme
- PoC-Hosting aus Phase 1.5
- **Fertig, wenn:** der Server per `tofu apply` reproduzierbar entsteht, von außen nur 80/443 über Cloudflare offen sind, ein Restore erfolgreich getestet ist und die Pakete aus Phase B mit der Datenbank auf dem Server laufen.

### Phase 3 – Angebote (erste App)

Repo: nach der App-Landkarte in `01-vision.md` (Vorschlag `codeslage/angebote`), Spec dort

- Workflow „Anfrage → Angebotsentwurf“ mit Claude API über das KI-Paket aus Phase B (Kostenlimit, Protokoll)
- Daten in der gemeinsamen Datenbank, Angebotsentwurf als Google Doc
- Einfache Ansicht zum Prüfen, Bearbeiten und Freigeben (Login per Google) und eine MCP-Schnittstelle
- Case Study: „Wie KI unsere Angebote vorbereitet“
- **Fertig, wenn:** eine Testanfrage über die Webseite zu einem prüfbaren Entwurf führt und ohne Freigabe nichts an Interessenten rausgeht.

### App Kalender-Assistent

- Termin gebucht (Workspace-Ereignis) → Anfrage in der Datenbank anlegen und das Gespräch vorbereiten
- **Fertig, wenn:** die Akzeptanzkriterien der eigenen Spec nachgewiesen sind.

### Erweiterung Phase 2.5 – Instagram und YouTube

- Beginnt erst, wenn Vorhaben 09 für LinkedIn fertig ist; LinkedIn bleibt der führende Kanal, per API wie in Vorhaben 09 (Spec `specs/09-content-pipeline/`). Dazu kommen Instagram und YouTube, weil Entscheider von Startups und KMU dort unterwegs sind
- Gemeinsames Format: ein kurzes Hochkant-Video, das als Reel, als Short und nativ auf LinkedIn läuft; die KI hilft bei Idee, Skript, Untertiteln und Texten, aufnehmen tut der Inhaber
- Veröffentlichen und Rückkanal (Kommentare, Statistiken) über die offiziellen APIs von Instagram und YouTube; Abnahme durch den Inhaber wie in Vorhaben 09
- Eigene Spec-Ergänzung zu Vorhaben 09, sobald 09 für LinkedIn abgeschlossen ist (09 steht in Stufe 6); das Kurzvideo-Format gehört zu dieser Erweiterung
- **Fertig, wenn:** die Akzeptanzkriterien der eigenen Spec nachgewiesen sind.

### App Kontakt-Assistent (warm)

- Merkt sich, wer auf Inhalte reagiert hat, wen der Inhaber bei Meetups oder Talks getroffen hat und wer Friendly User ist; erinnert ans Nachfassen und entwirft Nachrichten an Leute, die den Inhaber schon kennen; der Inhaber versendet selbst (Artikel IX)
- Quellen: Mails mit LinkedIn-Benachrichtigungen im eigenen Gmail (Workspace), offizielle APIs von Instagram und YouTube für Kommentare und Statistiken. LinkedIn bietet für Privatprofile nur eine API zum Veröffentlichen; Reaktionen und Kommentare lesen geht nur über eine Partner-Schnittstelle, Scraping verstößt gegen die Nutzungsbedingungen
- Keine Kaltakquise (Nicht-Ziel in `01-vision.md`)
- **Fertig, wenn:** die Akzeptanzkriterien der eigenen Spec nachgewiesen sind.

### App Rechnungen (bedingt)

- Rechnungen über die API eines Buchhaltungstools (Lexware Office oder sevDesk, ca. 10–30 €/Monat; `02-architektur.md`, „Später: Rechnungen“)
- **Bedingung:** erst nach Anmeldung einer Tätigkeit
- **Fertig, wenn:** die Akzeptanzkriterien der eigenen Spec nachgewiesen sind.

### Phase 4 – Demo-Kundenportal

Spec-Ordner: `specs/08-portal/`

- `apps/portal` mit `packages/auth` (aus Phase B) und `packages/ui`
- Öffentliche Demo mit Beispieldaten + geschützter „Premium“-Bereich
- Projektstatus, Tickets, (Platzhalter für) Rechnungen
- Klick-/Interessenmessung: Nutzen Besucher die Demo? Fragen sie danach an?
- Öffentliche Demo für Kunden → setzt Phase S voraus
- **Fertig, wenn:** Friendly User die Demo nutzen und Feedback geben können.

### Vorhaben Kit modellagnostisch

Spec-Ordner: `specs/10-kit-modellagnostisch/`

- Regeln, Abläufe und Rollen des Kits auch mit anderen Modellen und Agenten-Werkzeugen nutzbar: lokales Modell, Claude, Astra 6.3; ein gemeinsamer Einstieg mit Entscheidungslogik, zuerst über die vorhandenen Abos; die Aufgabenliste eines Vorhabens als halbautomatischer Verteiler
- Abgrenzung: Das KI-Paket für Apps gehört zu Phase B
- Spec jetzt; Clarify, Plan und Umsetzung nachrangig zu Phase B. Annahme: erst nach Phase B (Spec, Frage 15)
- **Fertig, wenn:** die Akzeptanzkriterien der Spec nachgewiesen sind.

### Vorhaben Quiz-Plattform

Repo: `codeslage/quiz`, Spec `specs/01-quiz/spec.md` dort; das erste echte Projekt aus der Vorlage (Phase 1.5; vorher nur die Probe-Repos `cwk-sample` und `cwk-sample-no-code`)

- Quizze mit Einzeldurchgängen wie die KI-Kompetenz-Quest, anonyme Speicherung, Auswertung über viele Spielende, Admin-Oberfläche mit Versionen
- Spec jetzt, Bau nach Phase 2; Entwicklung lokal, öffentlich erst mit Phase S
- **Fertig, wenn:** die Akzeptanzkriterien der Spec nachgewiesen sind und die KI-Kompetenz-Quest als erstes Quiz läuft.

### Später (nach Bedarf, Reihenfolge offen)

- **Talk/Pitch** „Wie schnell ist KI-getriebene Entwicklung wirklich?“ auf Basis der Soll/Ist-Daten
- **Podcast** mit Kollegen: Bereich auf der Webseite (Folgen, RSS-Feed); Hosting und Tools klären wir in einer eigenen Spec
- Weitere Apps nach Bedarf (z. B. KI-gestützte Marketing-Kampagnen)
- Eigene Server für Projekte, die aus dem PoC-Stadium herauswachsen (in Coolify eingebunden)
- Company-OS-Tools selbst hosten, wenn sie vermisst werden: Twenty, Plane, Outline
- Mobile: Capacitor (z. B. NFC) bzw. Expo, sobald der Mac da ist
- Integrationen Portal ↔ Aufgaben-Tool

## Querschnitt (in jeder Phase)

- Jede Phase durchläuft den SDD-Ablauf (`docs/prozess/sdd-ablauf.md`): Specify → Clarify → Plan → Tasks → Analyze → Implement → Verify → Retro (Befehle `/sdd-*`)
- Für jede Architekturentscheidung ein kurzes ADR in `docs/adr/`
- Soll/Ist-Tabelle oben pflegen
- **Content sammeln:** pro Phase kurze Notizen zu Learnings, Überraschungen, Fehlern und Zahlen in `docs/content/` (Rohmaterial für Case Studies, Talk und Podcast)
- Budget-Check am Ende jeder Phase

## Akzeptanzkriterien für diese Spec

- [ ] Inhaber bestätigt die Reihenfolge (Fundament → Projekt-Plattform → Webseite → Betriebssystem (lokal) → Server & Betrieb → Apps: Angebote, Kalender-Assistent, Instagram und YouTube, Kontakt-Assistent, Rechnungen (bedingt) → Portal; Content-Pipeline und Quiz parallel).
- [ ] Inhaber bestätigt die „Fertig, wenn“-Kriterien je Phase.

## Constitution-Check

| Artikel                          | Bewertung | Anmerkung                                                                                                                                                                |
| -------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I Spec zuerst                    | ✅        | jede Phase mit eigener Spec                                                                                                                                              |
| II Tests beweisen die Spec       | ✅        | „Fertig, wenn“ je Phase, Details in den Phasen-Specs                                                                                                                     |
| III Kleine Schritte              | ✅        | Phasen von 1–4 Wochen, darin einzelne PRs                                                                                                                                |
| IV Fragen statt raten            | ✅        | offene Fragen unten                                                                                                                                                      |
| V Keine zerstörerischen Aktionen | –         |                                                                                                                                                                          |
| VI Secrets nie ins Repo          | –         |                                                                                                                                                                          |
| VII Sicher als Standard          | –         | → Phasen-Specs                                                                                                                                                           |
| VIII Datenschutz & EU            | ✅        | Impressum/Datenschutz vor dem Livegang der Webseite                                                                                                                      |
| IX Mensch im Loop                | ✅        | Phase 3: ohne Freigabe geht nichts raus; Kontakt-Assistent nur mit Entwürfen, der Inhaber versendet selbst, keine Kaltakquise                                            |
| X Reproduzierbar                 | ✅        | Fundament zuerst; Server-Phase mit IaC und getestetem Restore                                                                                                            |
| XI Einfach vor vollständig       | ✅        | Server, sobald etwas live geht (Phase S, ADR 0018); Phase B beginnt lokal; Webseite zuerst als Klick-Dummy; Apps nacheinander statt Tools auf Vorrat; Mobile in „Später“ |
| XII Offen dokumentieren          | ✅        | Case Study je Phase, `docs/content/`                                                                                                                                     |
| XIII Wiederverwendbar            | ✅        | Projekt-Plattform mit Vorlage; gemeinsame Pakete in Phase B                                                                                                              |
| XIV Messen statt schätzen        | ✅        | Soll/Ist-Tabelle, Budget-Check                                                                                                                                           |
| XV Kein unnötiger Code           | ✅        | Code-Qualitäts-Checks ab Phase 1 (AK-18)                                                                                                                                 |
| XVI Fehler sind sichtbar         | ✅        | ab Phase 1: Mail bei fehlgeschlagenen geplanten CI-Läufen; ab Phase S: Benachrichtigung bei Backup- und Uptime-Fehlern                                                   |

## Offene Fragen

1. ~~Soll die Webseite schon vor Phase 1 als „Coming Soon“-Seite live gehen?~~ Beantwortet am 2026-11-05: Die Webseite kommt in Phase 2 als Klick-Dummy auf Cloudflare Pages, nicht auf eigener Infrastruktur.
2. Gibt es schon Friendly User, die man ab Phase 2 einbinden kann?
3. ~~Welche ersten Projekte kommen in Phase 1.5 dazu (Name, Stack, öffentlich oder privat)?~~ Beantwortet am 2026-11-19: Es gibt noch keine eigenen Projekte; das erste startet aus der Vorlage (`specs/05-projekt-plattform/spec.md`, Frage 1).
4. **Google-Workspace-Edition:** Reicht die aktuelle Edition, oder braucht es eine Edition, in der sich die Datenregion auf die EU festlegen lässt (Artikel VIII)? Zu klären in der Spec der Phase B (ADR 0018).
5. **Konten für Instagram und YouTube:** Business- oder Creator-Konto für Instagram (Meta-API), YouTube-Kanal (YouTube Data API): welche Konten und Zugänge sind fürs Veröffentlichen und den Rückkanal nötig?
6. **Anmeldung einer Tätigkeit:** Wann wird eine Tätigkeit angemeldet? Davon hängt die App Rechnungen ab.
7. **Nachrichten an bekannte Kontakte: Kanal und Einwilligung.** Teilweise beantwortet am 2026-12-15: Kaltakquise ist Nicht-Ziel (`01-vision.md`), aus „Akquise-Entwürfe“ wird der Kontakt-Assistent. Offen bleibt, über welchen Kanal und mit welcher Einwilligung er Leute anschreiben darf, die den Inhaber schon kennen: Werbung per Mail braucht nach § 7 UWG auch im B2B-Bereich eine vorherige ausdrückliche Einwilligung, und ein Treffen oder ein Kommentar ist keine (Einschätzung aus dem Review, keine Rechtsberatung). Dazu: wie lange Kontakte gespeichert werden (Artikel VIII). Zu klären in der Spec des Kontakt-Assistenten.
8. **Budget:** Vorschlag ~45 €/Monat, sobald der Server kommt; mehr als 45 € nur mit Einnahmen, also erst nach Anmeldung einer Tätigkeit (Frage 6). Preise Stand 2026-12-15, netto wie auf den Quellen; der Bestand ist wie in `docs/kosten.md` teils netto, teils brutto:

   | Posten                                          | Kosten/Monat                                                                                                                                                                                      | Quelle                                                                                                                                                                           |
   | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Bestand (Workspace Starter, Domain, Claude Pro) | ≈ 26,52 € ab 2027-02-18                                                                                                                                                                           | `docs/kosten.md`                                                                                                                                                                 |
   | Server Hetzner CX33 (4 vCPU, 8 GB)              | 8,99 € (≈ 10,70 € mit 19 % USt); derzeit „currently unavailable“                                                                                                                                  | [hetzner.com/cloud/cost-optimized](https://www.hetzner.com/cloud/cost-optimized/)                                                                                                |
   | Workspace mit EU-Datenregion                    | ab Business Standard (Starter unterstützt keine Datenregion): 13,60 € je Nutzer im Jahresvertrag, flexibel ≈ 16,20 € (abgeleitet aus „16 % sparen“; passt zu Starter 6,80 € bzw. 8,10 € flexibel) | [Preise](https://workspace.google.com/intl/de/pricing.html), [Datenregionen](https://knowledge.workspace.google.com/admin/compliance/choose-a-geographic-location-for-your-data) |
   | Anthropic Team                                  | ab 2 Plätzen, je 20 $ (jährlich) bzw. 25 $ (monatlich)                                                                                                                                            | [claude.com/pricing](https://claude.com/pricing)                                                                                                                                 |
   | Anthropic API                                   | nutzungsbasiert, z. B. Haiku 5.5 0,10 $ / 0,50 $ und Sonnet 5.5 2 $ / 10 $ je Mio. Tokens (Eingabe/Ausgabe)                                                                                       | [Preise der API](https://platform.claude.com/docs/en/about-claude/pricing)                                                                                                       |
   | Claude API für die Apps (Phase 3 ff.)           | hartes Monatslimit, Höhe in der Spec der Phase B; bei geringem Volumen eher Cent- als Euro-Beträge (`02-architektur.md`, A7)                                                                      | –                                                                                                                                                                                |

   Rechnung (Server mit 19 % USt ≈ 10,70 €): Bestand plus Server ≈ 37,22 €. Mit EU-Datenregion kommen im Jahresvertrag 5,50 € dazu (13,60 statt heute 8,10 €), flexibel ≈ 8,10 €; das ergibt ≈ 42,72 € bzw. ≈ 45,32 €, jeweils ohne Claude API. Mit Workspace flexibel und EU-Datenregion ist also schon vor dem ersten API-Aufruf kein Platz in 45 €. Zu entscheiden: Jahresvertrag, EU-Datenregion erst bei Bedarf oder ein anderes Budget. Ein Ersatz für den CX33 kann teurer sein (z. B. CPX32 ab 30,49 € netto, derzeit ebenfalls nicht verfügbar). Team statt Pro passt nicht in 45 €.

9. **Anthropic-Tarif:** Entschieden wird spätestens, wenn echte Daten Dritter durch Claude laufen, z. B. mit der ersten echten Anfrage. Bis dahin bleibt es bei Pro, und die Apps arbeiten mit Test- und eigenen Daten; die Freigabe dieser Specs hängt nicht davon ab. Zur Wahl stehen die API (Commercial Terms mit einbezogenem DPA, [Commercial Terms](https://www.anthropic.com/legal/commercial-terms)) und Team (mindestens 2 Plätze; ob der DPA gilt, ist zu prüfen).
10. **Zeit für Aufnahmen:** Wie viel Zeit pro Woche für Videoaufnahmen ist realistisch?

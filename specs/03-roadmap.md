# 03 – Roadmap

> Status: **Entwurf** – wartet auf Freigabe
> Stand: 2026-12-14 (Firmen-Betriebssystem, ADR 0018: Phase S als Nächstes nach Phase 1.5, neue Phase B – Betriebssystem, danach die Apps; Rechnungen aus „Später“ in die App-Liste); 2026-12-05 (Phase 2.5 Content-Pipeline, Spec `specs/09-content-pipeline/` geklärt, gleichrangig zur Quiz-Plattform); 2026-11-27 (Vorhaben Quiz-Plattform im eigenen Repo `codeslage/quiz`, Spec freigegeben am 2026-11-26, Bau nach Phase 2); 2026-11-19 (Start Phase 2, Spec `specs/06-webseite/`; Frage 3 beantwortet, Kit-Sync; Start Phase 1.5, Spec `specs/05-projekt-plattform/`; Ist und Ende für Phase 1: Abnahme 2026-11-18, Retro 2026-11-19); 2026-11-05 (Server erst bei Bedarf, ADR 0009; Webseite zuerst als Klick-Dummy auf Cloudflare Pages)
> Bezug: `CONSTITUTION.md` (v1.1.0), `01-vision.md`, `02-architektur.md`, `docs/adr/0018-firmen-betriebssystem.md`

## Ziel

Reihenfolge und Zuschnitt der Phasen so, dass möglichst früh etwas Sichtbares live ist und jede Phase für sich als Case Study taugt. Jede Phase bekommt **vor** der Umsetzung eine eigene Spec mit Akzeptanzkriterien und Tests.

## Reihenfolge

Erst das Betriebssystem, dann der Inhalt (`01-vision.md`, Abschnitt „Firmen-Betriebssystem“):

1. **Phase 1.5 – Projekt-Plattform** abschließen.
2. **Phase S – Server & Betrieb** als Nächstes. Sie ist Voraussetzung und nicht mehr „bei Bedarf“: Die gemeinsame Datenbank braucht den Server (ADR 0018).
3. **Phase B – Betriebssystem:** gemeinsame Pakete, Workspace-Anbindung, MCP-Grundgerüst.
4. **Die Apps**, jede aus der Projekt-Vorlage: Phase 3 Angebote (erste App), Kalender-Assistent, Akquise-Entwürfe, Rechnungen (bedingt). Dazwischen Instagram als Erweiterung von Phase 2.5 in `werkstatt`.
5. **Phase 4 – Demo-Kundenportal** als `apps/portal` im Monorepo (unverändert).

Phase 2.5 (Content-Pipeline) und das Vorhaben Quiz-Plattform laufen unverändert weiter.

## Soll/Ist – die Wette 🏁

Claude hat konservativ geschätzt (bei ~20 h/Woche). Der Inhaber wettet, dass es schneller geht. Wir halten die echten Zeiten fest, und die Abweichung wird selbst Teil der Case Study („Wie schnell ist KI-getriebene Entwicklung wirklich?“). Daraus entstehen später ein **Talk/Pitch** und Podcast-Folgen.

| Phase                             | Soll (Claude)                                                                               | Ist                                                                                                                           | Start      | Ende       |
| --------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| 0 – Discovery                     | –                                                                                           |                                                                                                                               | 2026-11-04 |            |
| 1 – Fundament (lokal)             | **2–3 Wochen** (≈ 50 h laut `tasks.md`; zuvor ~1 Woche, ursprünglich 1–2 Wochen mit Server) | **≈ 14,4 h** in 2 Wochen nebenbei (7 Arbeitstage; Retro `specs/04-fundament/retro.md`)                                        | 2026-11-05 | 2026-11-19 |
| 1.5 – Projekt-Plattform           | **~3 Wochen** (≈ 58 h laut `tasks.md`; zuvor ~1 Woche)                                      |                                                                                                                               | 2026-11-19 |            |
| 2 – Webseite (Klick-Dummy)        | 1–2 Wochen (≈ 35,75 h laut `tasks.md`; vorher 2–3 Wochen mit Formular und Coolify)          | **≈ 12,0 h** in 9 Tagen nebenbei (6 Arbeitstage), davon 5,8 h Arbeit und 6,2 h Wartezeit (Retro `specs/06-webseite/retro.md`) | 2026-11-19 | 2026-11-27 |
| 2.5 – Content-Pipeline            | ≈ 42 h laut `tasks.md`                                                                      |                                                                                                                               | 2026-11-25 |            |
| S – Server & Betrieb              | ~1 Woche                                                                                    |                                                                                                                               |            |            |
| B – Betriebssystem                | nach Spec                                                                                   |                                                                                                                               |            |            |
| 3 – Angebote (erste App)          | 2–4 Wochen                                                                                  |                                                                                                                               |            |            |
| App Kalender-Assistent            | nach Spec                                                                                   |                                                                                                                               |            |            |
| Erweiterung 2.5 – Instagram       | nach Spec                                                                                   |                                                                                                                               |            |            |
| App Akquise-Entwürfe              | nach Spec                                                                                   |                                                                                                                               |            |            |
| App Rechnungen (bedingt)          | nach Spec                                                                                   |                                                                                                                               |            |            |
| 4 – Demo-Kundenportal             | 3–4 Wochen                                                                                  |                                                                                                                               |            |            |
| Quiz-Plattform (`codeslage/quiz`) | nach dem Plan                                                                               |                                                                                                                               | 2026-11-26 |            |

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
- **Fertig, wenn:** die Akzeptanzkriterien der Spec nachgewiesen sind und ein echter Post die ganze Kette durchlaufen hat (AK-22).

### Phase S – Server & Betrieb

Spec-Ordner: wird bei Anlage nummeriert

- **Auslöser:** kommt direkt nach Phase 1.5. Die gemeinsame Datenbank des Betriebssystems braucht einen Server (ADR 0018); damit ist der Bedarf aus ADR 0009 jetzt absehbar. Zuvor galt: spätestens vor der ersten echten Kunden-Demo (siehe `04-fundament/spec.md`, offene Frage 7).
- Übernimmt die verschobenen AKs aus `04-fundament` (AK-6 bis AK-13, AK-19 bis AK-23)
- Anbieter nach den dann gültigen Preisen und der Verfügbarkeit wählen (ADR 0001 vertagt); Probe-Aufbau auf Stundenbasis vor dem ersten Einsatz
- Server per OpenTofu, Härtung, privates Admin-Netz, Coolify, PostgreSQL, Umgebungen int/prod, Backups mit getestetem Restore, Alarme
- PoC-Hosting aus Phase 1.5
- **Fertig, wenn:** der Server per `tofu apply` reproduzierbar entsteht, von außen nur 80/443 über Cloudflare offen sind und ein Restore erfolgreich getestet ist.

### Phase B – Betriebssystem

Spec-Ordner: wird bei Anlage nummeriert

- Gemeinsame Pakete ohne codeslage-spezifische Annahmen (Artikel XIII): `packages/db` (Schema, Migrationen, gemeinsame Tabellen wie Kontakte, Leads, Angebote, Freigaben), `packages/auth` (Google-Login), ein Paket für KI-Aufrufe mit Kostenlimit und Protokoll, ein Grundgerüst für MCP-Schnittstellen
- Workspace-Anbindung: Google-Login für die Apps, Zugriff auf Mail, Kalender und Dokumente, Ereignisse per Webhook
- Google Workspace und die Datenbank in `docs/dsgvo.md`, Server und Backups in `docs/kosten.md`
- **Fertig, wenn:** die Akzeptanzkriterien der Spec nachgewiesen sind (Erfolgskriterium 8 in `01-vision.md`: eine neue App aus der Vorlage nutzt die Pakete ohne Umbau und lässt sich über Claude bedienen).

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

### Erweiterung Phase 2.5 – Instagram

- Instagram als zweiter Kanal neben LinkedIn, aufbauend auf Vorhaben 09 (Spec `specs/09-content-pipeline/`); Abnahme durch den Inhaber wie dort
- **Fertig, wenn:** die Akzeptanzkriterien der eigenen Spec nachgewiesen sind.

### App Akquise-Entwürfe

- Recherche, Liste möglicher Kunden und Mail-Entwurf; der Inhaber prüft und versendet selbst, nichts geht automatisch raus (Artikel IX); Zulässigkeit nach § 7 UWG siehe Frage 7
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

- [ ] Inhaber bestätigt die Reihenfolge (Fundament → Projekt-Plattform → Webseite → Server & Betrieb → Betriebssystem → Apps: Angebote, Kalender-Assistent, Instagram, Akquise-Entwürfe, Rechnungen (bedingt) → Portal; Content-Pipeline und Quiz parallel).
- [ ] Inhaber bestätigt die „Fertig, wenn“-Kriterien je Phase.

## Constitution-Check

| Artikel                          | Bewertung | Anmerkung                                                                                                                                                   |
| -------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I Spec zuerst                    | ✅        | jede Phase mit eigener Spec                                                                                                                                 |
| II Tests beweisen die Spec       | ✅        | „Fertig, wenn“ je Phase, Details in den Phasen-Specs                                                                                                        |
| III Kleine Schritte              | ✅        | Phasen von 1–4 Wochen, darin einzelne PRs                                                                                                                   |
| IV Fragen statt raten            | ✅        | offene Fragen unten                                                                                                                                         |
| V Keine zerstörerischen Aktionen | –         |                                                                                                                                                             |
| VI Secrets nie ins Repo          | –         |                                                                                                                                                             |
| VII Sicher als Standard          | –         | → Phasen-Specs                                                                                                                                              |
| VIII Datenschutz & EU            | ✅        | Impressum/Datenschutz vor dem Livegang der Webseite                                                                                                         |
| IX Mensch im Loop                | ✅        | Phase 3: ohne Freigabe geht nichts raus; Akquise nur als Entwurf, der Inhaber versendet selbst                                                              |
| X Reproduzierbar                 | ✅        | Fundament zuerst; Server-Phase mit IaC und getestetem Restore                                                                                               |
| XI Einfach vor vollständig       | ✅        | Server, sobald die Datenbank ihn braucht (Phase S, ADR 0018); Webseite zuerst als Klick-Dummy; Apps nacheinander statt Tools auf Vorrat; Mobile in „Später“ |
| XII Offen dokumentieren          | ✅        | Case Study je Phase, `docs/content/`                                                                                                                        |
| XIII Wiederverwendbar            | ✅        | Projekt-Plattform mit Vorlage; gemeinsame Pakete in Phase B                                                                                                 |
| XIV Messen statt schätzen        | ✅        | Soll/Ist-Tabelle, Budget-Check                                                                                                                              |
| XV Kein unnötiger Code           | ✅        | Code-Qualitäts-Checks ab Phase 1 (AK-18)                                                                                                                    |
| XVI Fehler sind sichtbar         | ✅        | ab Phase 1: Mail bei fehlgeschlagenen geplanten CI-Läufen; ab Phase S: Benachrichtigung bei Backup- und Uptime-Fehlern                                      |

## Offene Fragen

1. ~~Soll die Webseite schon vor Phase 1 als „Coming Soon“-Seite live gehen?~~ Beantwortet am 2026-11-05: Die Webseite kommt in Phase 2 als Klick-Dummy auf Cloudflare Pages, nicht auf eigener Infrastruktur.
2. Gibt es schon Friendly User, die man ab Phase 2 einbinden kann?
3. ~~Welche ersten Projekte kommen in Phase 1.5 dazu (Name, Stack, öffentlich oder privat)?~~ Beantwortet am 2026-11-19: Es gibt noch keine eigenen Projekte; das erste startet aus der Vorlage (`specs/05-projekt-plattform/spec.md`, Frage 1).
4. **Google-Workspace-Edition:** Reicht die aktuelle Edition, oder braucht es eine Edition, in der sich die Datenregion auf die EU festlegen lässt (Artikel VIII)? Zu klären in der Spec der Phase B (ADR 0018).
5. **Instagram-Konto:** Business- oder Creator-Konto, und welcher Zugang zur Meta-API ist dafür nötig?
6. **Anmeldung einer Tätigkeit:** Wann wird eine Tätigkeit angemeldet? Davon hängt die App Rechnungen ab.
7. **Rechtlicher Rahmen für Akquise-Entwürfe:** Was ist bei Recherche, Kontaktlisten und Erstansprache zu beachten (§ 7 UWG, DSGVO), auch wenn der Inhaber selbst versendet? Werbung per Mail ohne Einwilligung kann auch im B2B-Bereich unzulässig sein, unabhängig davon, wer sie verschickt.
8. **Budget:** Die laufenden Kosten liegen ab 2027-02-18 schon ohne Server bei ≈ 26,52 €/Monat (`docs/kosten.md`); mit Server (ADR 0001/0009: ab ≈ 14 €), einer möglichen Workspace-Edition mit EU-Region und einem kommerziellen Anthropic-Tarif steigen sie deutlich über ~30 €. Budget anpassen oder Reihenfolge ändern?
9. **Anthropic-Tarif:** Bevor Claude Daten Dritter verarbeitet (Mails, Termine, Kontakte von Interessenten), braucht es laut `docs/dsgvo.md` einen kommerziellen Tarif mit DPA (Team oder API) statt Pro. Ab welcher App, und welcher Tarif?

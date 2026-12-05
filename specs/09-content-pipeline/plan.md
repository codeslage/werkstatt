# 09 – Content-Pipeline (Building in Public): Plan

> Status: **Entwurf** – wartet auf Freigabe
> Stand: 2026-12-05
> Bezug: `spec.md` (Status: Geklärt am 2026-12-05, freigegeben am 2026-11-26), `CONSTITUTION.md` (v1.1.0), ADR 0016, ADR 0017
> SDD-Stufe: 3 Plan

<!-- WIE wird die freigegebene Spec umgesetzt? -->

## Technischer Ansatz

Die Pipeline hat drei Teile, die zu den drei Arten von Arbeit passen:

| Teil                      | Läuft                                                       | Macht                                                                                                                                           | Wo                                                              |
| ------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Redaktion**             | in einer Claude-Code-Sitzung des Inhabers, Befehl `/post`   | Nacharbeit früherer Posts (Ablage, Styleguide-Vorschlag, Reichweite), dann Material sichten, Interview, Redaktionskonferenz, Entwurf als PR     | Befehl und Daten in `codeslage/internal`, Rollen in `werkstatt` |
| **Prüfungen** (`content`) | lokal in der Sitzung und in der CI des internen Repos       | Format, Styleguide-Regeln, Belege für Zahlen, „Öffentlich vs. intern“, Interview-Leck, Rhythmus, Unterschied und Abweichungsmaß – alles ohne KI | `tools/content` in `werkstatt` (öffentlich)                     |
| **Veröffentlichung**      | GitHub Actions im internen Repo, abends und bei jedem Merge | fällige, vom Inhaber gemergte Posts genau einmal auf LinkedIn posten, Status zurückschreiben, Fehler und Ablauf des Zugangs melden              | Workflows in `codeslage/internal`, Code aus `tools/content`     |

Leitlinien:

- **Code und Rollen öffentlich, Daten privat** (ADR 0016): Alles, was wiederverwendbar ist und die Arbeitsweise zeigt, liegt in `werkstatt`. Entwürfe, Interview-Antworten, Styleguide, Beispieltexte und der Veröffentlichungs-Zustand liegen in `internal` (G10).
- **KI nur in der Sitzung** (G11): Alle KI-Arbeit läuft über das Abo in der Sitzung des Inhabers. Workflows rufen keine KI auf; damit gibt es keinen API-Schlüssel und keine variablen KI-Kosten (AK-20).
- **Deterministisch prüfen, was prüfbar ist:** Jede Regel, die sich ohne KI prüfen lässt, ist Code mit Tests. Die KI-Rollen urteilen nur über das, was sich nicht zählen lässt (Neuigkeitswert, Stimme, Verständlichkeit).
- **Veröffentlichen höchstens einmal** (ADR 0017): Vor dem Aufruf von LinkedIn wird ein Vermerk „in Arbeit“ auf einen eigenen Zustands-Branch gepusht. Steht dort schon ein Vermerk, wird nie automatisch erneut gepostet.

## Bausteine & Struktur

### In `codeslage/werkstatt`

```
tools/content/                    # CLI `content`, ohne Abhängigkeiten außer Node 24
  src/cli.ts                      # Unterbefehle: check, due, publish, remind, diff, archive
  src/post.ts                     # Post-Datei lesen/schreiben (Frontmatter-Teilmenge, eigener Parser)
  src/schema.ts                   # Prüfung des Frontmatters und der Konferenz-/Lauf-Dateien (Artikel VII)
  src/style.ts                    # prüfbare Styleguide-Regeln (AK-6)
  src/numbers.ts                  # Zahlen und Zahlwörter gegen Quellen und Rechnungen (AK-2)
  src/leak.ts                     # Interview-Antworten außerhalb des Posts (AK-17)
  src/public.ts                   # Aufruf der bestehenden Öffentlich-Prüfung (`tools/public-scan` als Prozess, AK-7)
  src/schedule.ts                 # Fälligkeit, Abend-Slots, 1 pro Tag, 2 pro Woche, 24-h-Grenze (AK-9, AK-10, AK-19)
  src/approval.ts                 # Merge-Konto über die GitHub-API prüfen (AK-8)
  src/state.ts                    # Zustands-Branch: Vermerk „in Arbeit“, Ergebnis (AK-11)
  src/linkedin.ts                 # Posts-API, nur fetch (AK-9, AK-13)
  src/diff.ts                     # Wort-Unterschied und Abweichungsmaß (AK-15, AK-16)
  src/archive.ts                  # Ablage-Dateien für werkstatt erzeugen (AK-17)
  test/…                          # Unit-Tests mit Fixtures, LinkedIn und GitHub nachgestellt
  roles/                          # Rollen der Redaktionskonferenz als Markdown (öffentlich, ADR 0016)
docs/content/posts/<datum-slug>/  # öffentliche Ablage nach dem Post (AK-17)
docs/runbooks/linkedin-zugang.md  # Zugang einrichten und erneuern (AK-14)
docs/prozess/code-review.md       # Ausnahme vom Auto-Merge (Frage 20)
```

Abhängigkeitsrichtung: `tools/content` importiert nichts aus anderen `tools/` (Regel `nur-nach-packages`). Die Öffentlich-Prüfung wird deshalb als Prozess (`node tools/public-scan/src/cli.ts`) aufgerufen, nicht importiert. Neue Pakete: keine.

### In `codeslage/internal`

```
content/
  posts/<datum-slug>.md           # abgenommene Posts (main) bzw. Entwürfe (PR-Branch)
  entwuerfe/<id>/entwurf.md       # unveränderter KI-Entwurf (Grundlage für den Unterschied)
  entwuerfe/<id>/konferenz.md     # Protokoll der Redaktionskonferenz
  entwuerfe/<id>/interview.md     # Fragen und Antworten (bleibt intern)
  styleguide.md                   # Stimme in Prosa + prüfbare Regeln als JSON-Block
  beispiele/                      # Beispieltexte des Inhabers (V2)
  fundstuecke.md                  # Links des Inhabers als Trend-Aufhänger (AK-18)
  laeufe/<zeitstempel>.json       # Laufprotokoll je `/post` (AK-20)
  reichweite.json                 # Aufrufe und Reaktionen je Post (AK-23)
.claude/commands/post.md          # Befehl `/post` (Ablauf, lädt die Rollen aus der werkstatt-Kopie)
.github/workflows/content-check.yml    # PR-Prüfung der Posts
.github/workflows/content-publish.yml  # Veröffentlichung (abends + bei Merge)
.github/workflows/content-remind.yml   # Erinnerung an den Zugang (täglich)
Branch content-state: veroeffentlicht.json   # Zustand „in Arbeit“/„veröffentlicht“ (nicht main)
```

Die Workflows im internen Repo checken `werkstatt` (öffentlich, ohne Token) an einem festen Commit aus und rufen `tools/content` auf. Der Befehl `/post` steht nur im internen Repo, nicht im CWK-Manifest, damit er nicht in Projekt-Repos verteilt wird.

## Datenmodell & Schnittstellen

### Post-Datei (`content/posts/<datum-slug>.md`)

```markdown
---
id: 2026-12-09-zahl-der-woche
kanal: linkedin
format: zahl-der-woche
publish_at: 2026-12-09T19:00:00+01:00 # optional; ohne = sofort nach der Abnahme (G3)
status: geplant # geplant | zurueckgezogen | veroeffentlicht
quellen:
  - werkstatt@<sha>:specs/06-webseite/retro.md
rechnungen:
  - '12,0 h von 35,75 h = 34 %'
interview:
  - '<Satz aus dem Post, der auf eine Interview-Antwort zurückgeht>'
aufhaenger: https://… # optional, nur öffentliche Quelle oder Fundstück (AK-18)
veroeffentlicht: { am: …, link: … } # schreibt der Status-PR
---

Text des Posts
```

Der Parser kennt nur diese Felder und Typen; Unbekanntes oder Fehlendes wird abgelehnt (Artikel VII). Die Konferenz- und Laufprotokolle haben ein festes Gerüst mit Pflichtabschnitten bzw. Pflichtfeldern, das `content check` ebenso prüft.

### Styleguide-Regeln (JSON-Block in `styleguide.md`)

`maxZeichen`, `minZeichen`, `sprache: "de"`, `maxHashtags`, `maxEmojis`, `verboten: [Floskeln und KI-Muster]`, `anlassKriterien` (für AK-3). Der Prosateil beschreibt die Stimme für die KI-Rollen.

### Schnittstellen nach außen

| Schnittstelle                      | Zweck                                                                     | Recht/Secret                                                 |
| ---------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------ |
| LinkedIn Posts-API (`/rest/posts`) | Post im Namen des Inhabers anlegen; Antwort enthält die Kennung des Posts | `w_member_social`; Secret `LINKEDIN_TOKEN` im internen Repo  |
| LinkedIn `userinfo` (OpenID)       | einmalig die Kennung des Inhabers als Autor ermitteln (Runbook)           | `openid`, `profile`; Ergebnis als Variable `LINKEDIN_AUTHOR` |
| GitHub REST (internes Repo)        | PR zum Merge-Commit und dessen `merged_by` lesen (AK-8); Zustands-Branch  | `GITHUB_TOKEN` mit `contents: write`, `pull-requests: read`  |
| Variablen                          | `OWNER_LOGIN`, `LINKEDIN_TOKEN_EXPIRES` (Datum), `LINKEDIN_AUTHOR`        | keine Secrets                                                |

Die API-Details (Version-Header, Feldnamen) werden vor der Umsetzung gegen die aktuelle LinkedIn-Doku geprüft (Risiken).

## Redaktionskonferenz (G12, AK-4, AK-5)

Die Rollen liegen als Markdown in `tools/content/roles/` (öffentlich). Der Befehl `/post` ist der **Chefredakteur**: Er schreibt nicht, er führt den Ablauf und entscheidet am Ende. Jede andere Rolle läuft als eigener Subagent mit eigenem Kontext.

| Rolle (v1)        | Aufgabe                                                                                                                                                                    | Darf             |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| **Scout**         | Material seit dem letzten Lauf in `werkstatt` sichten, Fundstücke und öffentliche Trend-Quellen lesen, 1–3 Anlässe mit Format vorschlagen oder „kein Anlass“ (AK-3, AK-18) | vorschlagen      |
| **Interviewer**   | 3 (höchstens 5) kurze Fragen an den Inhaber zum gewählten Anlass (AK-4)                                                                                                    | fragen           |
| **Ghostwriter**   | einziger Schreiber; Entwurf aus Material, Interview, Styleguide und Beispieltexten; antwortet in Runde 2 auf Einwände                                                      | schreiben        |
| **Party-Pooper**  | Was ist neu? Würde ich stoppen beim Scrollen? Könnte das jeder posten?                                                                                                     | **Veto** (AK-5)  |
| **Prüfer**        | Fakten gegen Quellen, Stimme gegen Beispieltexte, Verständlichkeit für die Zielgruppe (KMU, Startups im DACH-Raum); dazu das Ergebnis von `content check`                  | Befunde          |
| **Stil-Archivar** | nach Abnahmen: aus Unterschieden einen Styleguide-Vorschlag ableiten (AK-15)                                                                                               | Vorschlag als PR |

Ablauf eines Laufs von `/post`:

1. **Nacharbeit** für Posts, die seit dem letzten Lauf veröffentlicht wurden: Unterschied und Abweichungsmaß (`content diff`, AK-16), Styleguide-Vorschlag des Stil-Archivars als PR im internen Repo (AK-15), Ablage als PR in `werkstatt` nach `content check --ablage` (AK-7, AK-17), Reichweite nach 7 Tagen vom Inhaber erfragen oder gemeinsam im Browser ablesen, sonst „nicht erhoben“ (AK-23).
2. **Scout** schlägt Anlässe vor; ohne Anlass endet der Lauf mit Vermerk „kein Post“ (AK-3).
3. **Interviewer** fragt den Inhaber; ohne Antworten kein Entwurf (AK-4).
4. **Ghostwriter** schreibt; `content check` läuft (AK-2, AK-6); bei Regelverstoß wird der Entwurf verworfen und neu geschrieben, nicht von Hand repariert.
5. **Runde 1:** Party-Pooper und Prüfer bewerten unabhängig, ohne die Bewertungen der anderen (AK-5).
6. **Runde 2:** Ghostwriter antwortet auf die Einwände und überarbeitet; die Kritiker sehen Antwort und Fassung und bleiben bei ihrem Urteil oder ändern es. Höchstens 2 Überarbeitungsrunden.
7. **Chefredakteur** entscheidet: Entwurf zur Abnahme (PR mit Post, Entwurf, Konferenz-Protokoll und Slot-Vorschlag, AK-1, AK-19), kein Post (Vermerk mit Begründung) oder Frage an den Inhaber.
8. **Laufprotokoll** nach `content/laeufe/` (AK-20).

## Veröffentlichung (ADR 0017)

`content-publish.yml` läuft im internen Repo bei jedem Push auf `main`, der `content/posts/**` ändert, und zeitgesteuert alle 15 Minuten von 15:00 bis 21:45 UTC (abends in Deutschland, Sommer- und Winterzeit). Ablauf je Post (`content publish`):

1. **Fällig?** Status `geplant`, `publish_at` erreicht oder leer (AK-9); mehr als 24 h überfällig → nicht posten, Fehler (AK-10).
2. **Abgenommen?** Der letzte Commit, der die Post-Datei auf `main` geändert hat, gehört zu einem PR, den `OWNER_LOGIN` gemergt hat; ein direkter Push oder ein anderes Konto → nicht posten, Fehler (AK-8).
3. **Zustand prüfen:** Steht für die `id` auf `content-state` schon ein Vermerk, wird nicht gepostet; ein Vermerk „in Arbeit“ ohne Ergebnis führt zu einem Fehler zur Prüfung von Hand (AK-11).
4. **Öffentlich-Prüfung** des Textes (AK-7).
5. **Vermerk „in Arbeit“** pushen; scheitert der Push (Wettlauf), abbrechen.
6. **LinkedIn aufrufen**, Kennung und Link als Ergebnis auf `content-state` schreiben.
7. **Status-PR** auf `main` (Status `veroeffentlicht`, Zeitpunkt, Link). Er veröffentlicht nichts und darf automatisch gemergt werden; bis dahin schützt der Zustands-Branch vor einem zweiten Post (Frage 19).

Fehler (AK-10, AK-11, AK-13) beenden den Lauf rot, mit Post-ID und Grund als Fehlermeldung und in der Zusammenfassung des Laufs. Die Mail kommt über die bestehende Benachrichtigung von GitHub bei fehlgeschlagenen Läufen (wie Drift-Check und Historien-Scan, T-41). `content-concurrency` als `concurrency`-Gruppe verhindert parallele Läufe.

`content-remind.yml` läuft täglich und schlägt ab 7 Tagen vor `LINKEDIN_TOKEN_EXPIRES` fehl, bis die Variable nach dem Erneuern neu gesetzt ist (AK-14). Ein 401 von LinkedIn führt ebenso zu einem roten Lauf.

**Actions-Minuten:** 28 Läufe pro Tag × höchstens 1 Minute + Erinnerung + PR-Prüfungen ≈ 900 Minuten im Monat, unter dem Freikontingent von 2.000 Minuten für private Repos (G9, `docs/kosten.md`).

**PR-Prüfung** (`content-check.yml`): Bei jedem PR auf `main` im internen Repo laufen `content check` für alle geänderten Posts und Protokolle (AK-2, AK-6, AK-7, AK-19).

## Schritte (je ein PR)

### Schritt 1 (PR-1, werkstatt) – Prozess: kein Auto-Merge für veröffentlichende PRs

`docs/prozess/code-review.md`: PRs, die etwas veröffentlichen oder künftige Posts prägen (Post, öffentliche Ablage, Styleguide), mergt nur der Inhaber; Claude aktiviert dafür kein Auto-Merge. Änderung nach `governance.md` mit Freigabe des Inhabers. ADR 0016 und 0017 sind schon mit diesem Plan da.

### Schritt 2 (PR-2, werkstatt) – `tools/content`: Format und Prüfungen

Post-Parser und Schema, Styleguide-Regeln, Belege für Zahlen (inkl. Zahlwörter und Rechnungen), Öffentlich-Prüfung per Prozessaufruf, Interview-Leck, Rhythmus und Slots, Unterschied und Abweichungsmaß; `content check`, `content diff`. Tests zuerst, mit Fixtures (AK-2, AK-3-Kriterien, AK-6, AK-7, AK-16, AK-19, Teil von AK-17).

### Schritt 3 (PR-3, werkstatt) – `tools/content`: Veröffentlichung

`content due`, `content publish`, `content remind`; Merge-Konto, Zustands-Branch, LinkedIn-Client, 24-h-Grenze, Rückzug und Verschieben. LinkedIn und GitHub in Tests nachgestellt, inkl. Wettlauf, 401, Netzfehler und Vermerk ohne Ergebnis (AK-8 bis AK-14). Runbook `linkedin-zugang.md`.

### Schritt 4 (PR-4, internal) – Workflows, Zugang, Doku

`content-check.yml`, `content-publish.yml`, `content-remind.yml`, Ordner `content/`, Branch `content-state`, Variablen und Secret. 👤 V1: Inhaber legt die LinkedIn-App mit „Share on LinkedIn“ und „Sign In with LinkedIn (OpenID)“ an und erzeugt den Zugang nach Runbook. Negativtests: direkter Push und Merge durch anderes Konto posten nicht, abgelaufener Zugang meldet sich (AK-8, AK-13, AK-14). In `werkstatt` (eigener kleiner PR im selben Schritt): `docs/dsgvo.md` (LinkedIn), `docs/secrets.md`, `docs/kosten.md` (Actions-Minuten im privaten Repo) (AK-21).

### Schritt 5 (PR-5, werkstatt + internal) – Redaktion

Rollen in `tools/content/roles/`, Befehl `/post` im internen Repo, Styleguide-Gerüst mit Regeln, Beispieltext aus V2, `fundstuecke.md`. Tests: Gerüst-Prüfung von Konferenz- und Laufprotokoll, „kein Anlass“ bei leerem Material, Interview-Pflicht (AK-1, AK-3, AK-4, AK-5, AK-18, AK-20). Probelauf mit Material aus der Retro von Phase 2, ohne Merge.

### Schritt 6 (PR-6, werkstatt + internal) – Lernschleife, Ablage, Reichweite

Nacharbeit in `/post`: Styleguide-Vorschlag (AK-15), Ablage (`content archive`, AK-17), Reichweite (AK-23). Tests: Ablage enthält Styleguide nicht, Interview-Leck schlägt an, nächster Lauf nutzt den gültigen Styleguide.

### Schritt 7 (manuell) – Ende-zu-Ende

Erster echter Post über die ganze Kette, Urteil des Inhabers über die Stimme, Protokoll (AK-22).

## Teststrategie

| AK    | Testart                                                                                                    | Wo                                                    |
| ----- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| AK-1  | Unit (PR-Inhalt aus Lauf-Ergebnis) + manuell (Probelauf, AK-22)                                            | `tools/content/test/run.test.ts`, Protokoll Schritt 5 |
| AK-2  | Unit: Zahl ohne Beleg, Zahlwort, Rechnung mit belegten Eingaben                                            | `numbers.test.ts`                                     |
| AK-3  | Unit: „kein Anlass“ bei Material ohne Kriterium; manuell im Probelauf                                      | `run.test.ts`                                         |
| AK-4  | Unit: Entwurf ohne gekennzeichnete Interview-Aussage oder ohne Antworten wird abgelehnt                    | `schema.test.ts`                                      |
| AK-5  | Unit: Gerüst des Konferenz-Protokolls (Runde 1 unabhängig, Veto, ≤ 2 Runden, Ergebnis) + manuell           | `schema.test.ts`, Protokoll Schritt 5                 |
| AK-6  | Unit: Länge, Sprache, Floskeln, Hashtags, Emojis, unbekannte Felder                                        | `style.test.ts`, `schema.test.ts`                     |
| AK-7  | Unit mit Negativtest (Sperrbegriff, Mail-Adresse, IP) über `public-scan`                                   | `public.test.ts`                                      |
| AK-8  | Unit (GitHub nachgestellt): Merge durch Inhaber, anderes Konto, direkter Push + Negativtest live           | `approval.test.ts`, Protokoll Schritt 4               |
| AK-9  | Unit: Zeitlogik (Zeitpunkt, sofort, späterer von Zeitpunkt und Abnahme)                                    | `schedule.test.ts`                                    |
| AK-10 | Unit: 24-h-Grenze                                                                                          | `schedule.test.ts`                                    |
| AK-11 | Unit: doppelter Lauf, Wettlauf beim Vermerk, Vermerk ohne Ergebnis                                         | `state.test.ts`, `publish.test.ts`                    |
| AK-12 | Unit: Status `zurueckgezogen`, neuer Zeitpunkt                                                             | `schedule.test.ts`                                    |
| AK-13 | Unit: 401, Netzfehler, Öffentlich-Treffer → roter Lauf mit Post-ID und Grund; live einmal mit Mail-Eingang | `publish.test.ts`, Protokoll Schritt 4                |
| AK-14 | Unit: Erinnerung ab Tag −7 täglich; Runbook                                                                | `remind.test.ts`, `docs/runbooks/linkedin-zugang.md`  |
| AK-15 | Unit: Vorschlag entsteht als Datei-Änderung, nächster Lauf liest den gemergten Styleguide                  | `run.test.ts`                                         |
| AK-16 | Unit: Abweichungsmaß                                                                                       | `diff.test.ts`                                        |
| AK-17 | Unit: Ablage-Dateien, Styleguide nicht enthalten, Interview-Leck (Negativtest)                             | `archive.test.ts`, `leak.test.ts`                     |
| AK-18 | Unit: Aufhänger nur mit Quelle, LinkedIn-Adressen als Quelle abgelehnt, Werkstatt-Bezug Pflicht            | `schema.test.ts`                                      |
| AK-19 | Unit: 1 pro Tag (Abnahme und Verschieben), Slot-Vorschlag 2 pro Woche, nur Abend-Fenster                   | `schedule.test.ts`                                    |
| AK-20 | Unit: Gerüst des Laufprotokolls, keine Interview-Antworten im Wortlaut                                     | `schema.test.ts`                                      |
| AK-21 | manuell (Review)                                                                                           | `docs/dsgvo.md`, `docs/secrets.md`, `docs/kosten.md`  |
| AK-22 | manuell, protokolliert                                                                                     | `docs/protokolle/…-09-ende-zu-ende.md`                |
| AK-23 | Unit: Eintrag oder „nicht erhoben“ nach 7 Tagen; Erhebung manuell                                          | `run.test.ts`                                         |

Die KI-Rollen selbst werden nicht automatisiert bewertet. Automatisiert geprüft wird, dass ihr Ergebnis die Form und die Regeln einhält.

## Constitution-Check

| Artikel                          | Bewertung | Anmerkung                                                                                                                                                                                         |
| -------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I Spec zuerst                    | ✅        | Spec geklärt und freigegeben                                                                                                                                                                      |
| II Tests beweisen die Spec       | ✅        | jedes AK mit Test (Tabelle); KI-Anteile über Form- und Regelprüfung, Qualität über AK-22                                                                                                          |
| III Kleine Schritte              | ✅        | 6 PRs + 1 manueller Schritt; `main` in beiden Repos nur per PR, der Zustand liegt auf einem eigenen Branch                                                                                        |
| IV Fragen statt raten            | ✅        | Plan-Fragen P1–P4 unten; LinkedIn-Details vor der Umsetzung gegen die Doku prüfen                                                                                                                 |
| V Keine zerstörerischen Aktionen | ✅        | nichts wird gelöscht; Rückzug nur vor der Veröffentlichung                                                                                                                                        |
| VI Secrets nie ins Repo          | ✅        | `LINKEDIN_TOKEN` als Secret im internen Repo; Sperrliste wie bisher als Secret; kein KI-Schlüssel                                                                                                 |
| VII Sicher als Standard          | ✅        | Zugang nur `w_member_social` (+ OpenID für die Autor-Kennung); `GITHUB_TOKEN` mit den nötigsten Rechten; Frontmatter, Protokolle und KI-Ergebnisse gegen ein Schema geprüft, Ungültiges abgelehnt |
| VIII Datenschutz & EU            | ⚠️        | wie Spec: LinkedIn außerhalb der EU, nur Daten des Inhabers; Interview-Antworten bleiben intern                                                                                                   |
| IX Mensch im Loop                | ✅        | Veröffentlichung prüft das Merge-Konto (AK-8); Ablage und Styleguide nur per Merge des Inhabers; KI nur in der Sitzung mit dem Inhaber                                                            |
| X Reproduzierbar                 | ✅        | Workflows, Rollen, Befehl und Regeln im Repo; LinkedIn-App und Zugang als Runbook                                                                                                                 |
| XI Einfach vor vollständig       | ✅        | keine neuen Pakete, kein Server, keine KI-API; eigener kleiner Frontmatter-Parser statt YAML-Paket; Mail über bestehende GitHub-Benachrichtigung                                                  |
| XII Offen dokumentieren          | ✅        | ADR 0016 und 0017; Rollen und Code öffentlich; Ablage jedes Posts                                                                                                                                 |
| XIII Wiederverwendbar            | ✅        | `tools/content` ohne codeslage-Annahmen im Kern: Kanal, Quellen, Regeln und Rollen sind Daten                                                                                                     |
| XIV Messen statt schätzen        | ✅        | Abweichungsmaß, Laufprotokolle, Reichweite, Actions-Minuten in `kosten.md`                                                                                                                        |
| XV Kein unnötiger Code           | ✅        | jede Datei aus der Struktur oben gehört zu einem AK (Teststrategie)                                                                                                                               |
| XVI Fehler sind sichtbar         | ✅        | rote Läufe mit Grund → Mail (AK-10, AK-11, AK-13, AK-14); „kein Post“ mit Begründung                                                                                                              |

## Risiken

- **Mail ohne Grund:** Die Benachrichtigung von GitHub bei roten Läufen zeigt eventuell nur den Lauf, nicht den Grund. Prüfung im Schritt 4; reicht der Link zum Lauf nicht für AK-13, kommt eine eigene Mail über Google Workspace (dann ADR-Nachtrag, Secret).
- **Benachrichtigung geht an den letzten Bearbeiter des Crons** (T-41): Ändert ein anderes Konto die Workflows, gehen die Mails dorthin.
- **LinkedIn-API ändert sich** (Version-Header, Felder): Prüfung gegen die Doku vor Schritt 3; der Client ist eine kleine Datei.
- **GitHub-Cron verzögert sich:** Bei Lastspitzen kann ein Lauf ausfallen; der nächste 15-Minuten-Lauf holt nach. Die 30 Minuten aus AK-9 können in Ausnahmen überschritten werden; das wird im Laufprotokoll sichtbar.
- **Zwei Repos in einer Sitzung:** `/post` braucht `internal` und `werkstatt`. Auf dem Mac liegen beide nebeneinander; in einer Cloud-Sitzung müssen beide angehängt sein (Runbook-Hinweis in `post.md`).
- **Abo-Kontingent:** Eine Konferenz mit 4–5 Subagents verbraucht spürbar. Gemessen über AK-20; bei Engpass weniger Rollen in Runde 2.

## Plan-Fragen

| #   | Frage                                                                                                                                       | Vorschlag                                             | Antwort |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------- |
| P1  | Rollen v1 wie oben (Scout, Interviewer, Ghostwriter, Party-Pooper, Prüfer, Stil-Archivar; Chefredakteur = Befehl)? Weitere erst bei Bedarf. | ja                                                    |         |
| P2  | Mail bei Fehlern zuerst über die GitHub-Benachrichtigung, eigene Mail nur, wenn der Grund dort fehlt?                                       | ja                                                    |         |
| P3  | Befehl `/post` im internen Repo, Rollen öffentlich in `werkstatt`?                                                                          | ja (Rollen sind Teil der Story, Daten bleiben privat) |         |
| P4  | Abend-Fenster 16:00–22:45 deutscher Zeit, Standard-Slot 19:00?                                                                              | ja                                                    |         |

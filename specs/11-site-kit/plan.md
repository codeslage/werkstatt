# 11 – Site-Kit: Plan

> Status: **Freigegeben** am 2026-12-27 vom Inhaber im Chat: Plan, Tasks und Modellwahl gemeinsam
> Stand: 2026-12-27
> Bezug: `spec.md` (Status: Freigegeben), `CONSTITUTION.md` (v1.5.0), ADR 0014, ADR 0019, ADR 0020
> SDD-Stufe: 2 Plan

## Technischer Ansatz

- **Kit:** `packages/site-kit` mit Astro-Bauteilen als Quelltext, ohne ausgeliefertes JavaScript (ADR 0014). Kundenseiten binden es per Git-Tag ein (ADR 0019).
- **Musterseite:** `apps/site-kit-demo` mit erfundenen Inhalten und zwei Themes. Sie wird nur lokal und in der CI gebaut, nicht veröffentlicht.
- **Prüfung der Inhalte:** Jedes Bauteil prüft seine Angaben mit einem Schema (`astro/zod`, in Astro enthalten). Fehler brechen den Build ab und nennen Bauteil und Angabe.
- **Echte Angaben:** Im Kundenrepo stehen Platzhalter und Beispielwerte. Echte Werte und Bilder liegen in einem Ordner außerhalb jedes Repos. Ein Skript setzt sie beim Bauen lokal ein.
- **Vorschau:** Cloudflare Pages hinter Access, je Kunde getrennt. Der Inhaber gibt jeden Stand durch den Upload frei (ADR 0020).

Neue Abhängigkeiten im Repo: keine neuen Pakete. Astro, Playwright, axe, Lighthouse CI und `wrangler` sind bereits im Einsatz (`apps/web`); Kit und Musterseite nutzen dieselben Versionen.

## Bausteine & Struktur

| Baustein                               | Aufgabe                                                                                          |
| -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `packages/site-kit/src/components/`    | die Bauteile aus der Spec, je eine `.astro`-Datei                                                |
| `packages/site-kit/src/schema/`        | Schema je Bauteil und für das Theme, `parseProps` mit einheitlicher Fehlermeldung                |
| `packages/site-kit/src/integration.js` | Astro-Integration: prüft Einstellungen, erzeugt `/theme.css`, setzt die Sperre für Suchmaschinen |
| `packages/site-kit/src/private/`       | Platzhalter ersetzen, echte Werte im Repo suchen, Ausgabe außerhalb des Repos                    |
| `packages/site-kit/testing/`           | gemeinsame Browser-Prüfungen für Musterseite und Kundenseiten                                    |
| `apps/site-kit-demo/`                  | Musterseite, zwei Themes, Browser-Tests, Lighthouse                                              |
| `tools/site-preview/`                  | Upload eines freigegebenen Stands und Liste alter Stände                                         |
| `infra/tofu/previews/`                 | Pages-Projekte, Domains, DNS und Access je Vorschau                                              |
| Kundenrepo (privat)                    | Seiten, Beispielwerte, Theme, Prüfaufruf; keine Bauteile, keine echten Angaben                   |

Abhängigkeiten zeigen nur in eine Richtung: Kundenrepo und `apps/site-kit-demo` → `packages/site-kit`. Das Kit importiert nichts aus Apps, Tools oder Infrastruktur (Dependency-Cruiser und `tools/astro-imports` prüfen das).

`02-architektur.md` bekommt `packages/site-kit` und `apps/site-kit-demo`; `packages/ui` bleibt für spätere Apps mit Next.js (Annahme A3 der Spec).

## Datenmodell & Schnittstellen

### Integration

`siteKit({ theme, live })` in `astro.config`:

- `theme`: Farben, Schriften, Abstände, Rundungen. Alle Angaben sind Pflicht und werden geprüft. Daraus entsteht `/theme.css`; Inline-CSS gibt es nicht, damit eine strenge Content-Security-Policy möglich bleibt.
- `live`: Standard `false`. Dann trägt jede Seite `noindex`, und `_headers` enthält `X-Robots-Tag: noindex`. `robots.txt` sperrt den Abruf nicht, weil Suchmaschinen `noindex` sonst nicht lesen.

### Bauteile

| Bauteil                | Name                       | Pflicht                         | Optional                      |
| ---------------------- | -------------------------- | ------------------------------- | ----------------------------- |
| Grundgerüst            | `SiteLayout`               | Titel, Beschreibung, Seitenname | Bild für geteilte Links       |
| Kopf- und Fußbereich   | `SiteHeader`, `SiteFooter` | Name, Links, Pflichtseiten      | Logo                          |
| Einstieg               | `Hero`                     | Leitsatz                        | Text, Bild, Handlungsaufruf   |
| Leistungen             | `Services`                 | Überschrift, Einträge           | Preis, Dauer, Bild je Eintrag |
| Galerie                | `Gallery`                  | Bilder mit Beschreibung         | Bildunterschrift              |
| Anlässe                | `Occasions`                | Stichworte                      | Einleitung                    |
| Ablauf                 | `Steps`                    | Schritte                        | Einleitung                    |
| Über mich              | `About`                    | Text                            | Porträt mit Beschreibung      |
| Häufige Fragen         | `Faq`                      | Fragen und Antworten            | Einleitung                    |
| Kontakt                | `Contact`                  | mindestens Telefon oder Mail    | Profil, Buchung               |
| Rahmen für Pflichttext | `LegalPage`                | Titel, Text                     | Stand                         |

- Unbekannte Angaben sind Fehler. Links sind nur mit `https:`, `mailto:`, `tel:` oder als Pfad der eigenen Seite erlaubt.
- Fehlermeldung: `site-kit: <Bauteil>.<Angabe>: <Grund>`, ohne den eingegebenen Wert, damit keine Kundendaten in Protokolle geraten.
- Menü und Fragen nutzen HTML-Elemente mit eingebauter Tastaturbedienung (`details`, `summary`), also kein JavaScript.
- Das Kit enthält keine festen sichtbaren Texte. Auch Beschriftungen wie „Menü“ kommen von der Seite.

### Festgelegter Vertrag für PR-01

Module, die eine Kundenseite direkt aus `node_modules` lädt (`astro.config`, Playwright), sind JavaScript mit geprüften JSDoc-Typen: Node führt TypeScript dort nicht aus. Bauteile bleiben `.astro`-Dateien.

**Schema** (`@codeslage/site-kit/schema`): `parseProps(bauteil, angaben)` und `parseTheme(theme)` geben die geprüften Angaben zurück oder werfen einen `Error`. Die Meldung hat je Fehler eine Zeile `site-kit: <Bauteil>.<Angabe>: <Grund>`, Listen mit Index, z. B. `site-kit: SiteHeader.links.0.href: …`, beim Theme `site-kit: theme.colors.accent: …`. Eingegebene Werte stehen nicht in der Meldung. Leere Texte gelten als ungültig, unbekannte Angaben auch. Bei einer unbekannten Angabe nennt die Meldung nur den bekannten Pfad und die dort erlaubten Namen, nie den fremden Namen, weil er Kundendaten enthalten kann: `site-kit: LegalPage: unbekannte Angabe, erlaubt sind title, text, updated`. Pflichttexte mit versteckten Inhalten (`hidden`, `<template>`) lehnt der Build ab (`LegalPage.text`).

**Theme:** `colors` mit `background`, `surface`, `text`, `textMuted`, `accent`, `onAccent`, `border` (je sechs Hex-Stellen, z. B. `#1a2b3c`), `fonts` mit `heading`, `body` (Schriftliste als Text), `spacing` mit `section`, `gap` und dazu `radius` (Zahl mit `rem` oder `px`, `radius` auch `0`). Alles ist Pflicht.

**Integration:** `siteKit({ theme, live })`, `live` ist optional (`false`). Sie erzeugt `/theme.css` mit den Variablen `--kit-color-background`, `--kit-color-surface`, `--kit-color-text`, `--kit-color-text-muted`, `--kit-color-accent`, `--kit-color-on-accent`, `--kit-color-border`, `--kit-font-heading`, `--kit-font-body`, `--kit-space-section`, `--kit-space-gap`, `--kit-radius` auf `:root`. Bei `live: false` steht in jeder Seite `<meta name="robots" content="noindex">`, und `_headers` im Build enthält für `/*` die Zeile `X-Robots-Tag: noindex`; eigene Einträge aus `public/_headers` bleiben erhalten. Bei `live: true` fehlt beides. `robots.txt` erzeugt sie nie.

| Bauteil      | Angaben (Pflicht)                                           | Angaben (optional)                                       | Slots                                                  |
| ------------ | ----------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------ |
| `SiteLayout` | `title`, `description`, `siteName`, `skipLabel`             | `image` (Pfad der eigenen Seite, als `og:image` absolut) | Standard (in `<main id="inhalt">`), `header`, `footer` |
| `SiteHeader` | `name`, `links`, `menuLabel`                                | `logo` mit `src`, `alt`                                  | –                                                      |
| `SiteFooter` | `name`, `legalLinks`                                        | `links`, `logo` mit `src`, `alt`                         | –                                                      |
| `LegalPage`  | `title` und Text im Standard-Slot (Fehler `LegalPage.text`) | `updated` (sichtbarer Text zum Stand)                    | Standard                                               |

- Links haben `label` und `href`, Listen mindestens einen Eintrag. Erlaubt sind `https:`, `mailto:`, `tel:`, Pfade ab `/` (nicht `//`) und `#anker`.
- `SiteLayout` setzt `lang="de"`, den Seitentitel genau wie `title`, die Beschreibung, `og:site_name` und einen Sprunglink mit `skipLabel` zu `#inhalt` als erstes fokussierbares Element.
- `SiteHeader`, `SiteFooter` und `LegalPage` tragen `data-kit="header"`, `"footer"` und `"legal"`. In `LegalPage` steht der Text aus dem Slot in einem Element mit `data-kit-part="text"`, getrennt von Titel und Stand. Im Kopf verweist der Name (oder das Logo) auf `/`.
- Menü: Unter 768 px sind die Links verborgen, bis das Bedienelement mit dem Namen `menuLabel` ausgelöst wird, per Klick, Enter oder Leertaste; erneutes Auslösen schließt, der Fokus bleibt darauf. Ab 768 px sind die Links immer sichtbar, das Bedienelement nicht.
- Fehlt das Logo, gibt es kein `img` im Bauteil.

**Musterseite** (`apps/site-kit-demo`): Name „Musterladen“, `menuLabel` „Menü“, `skipLabel` „Zum Inhalt“, Links „Start“ → `/`, „Impressum“ → `/impressum/`, „Datenschutz“ → `/datenschutz/`, Pflichtseiten im Fuß „Impressum“ und „Datenschutz“, Logo mit Alternativtext „Logo Musterladen“. `/impressum/` und `/datenschutz/` nutzen `LegalPage` mit den Titeln „Impressum“ und „Datenschutz“, `/impressum/` mit `updated`. `/minimal/` nutzt alle Bauteile nur mit Pflichtangaben. `DEMO_THEME=a|b` wählt das Theme, `DEMO_LIVE=1` setzt `live: true`, `DEMO_OUT_DIR` den Ausgabeordner. Playwright-Projekte: `theme-a` und `theme-b`.

**Gemeinsame Prüfungen** (`@codeslage/site-kit/testing`): `defineSiteChecks({ paths, menuLabel })` legt Playwright-Tests für jede Seite an, ohne Wissen über die Musterseite: AK-6 (375 px und 1280 px), AK-7 (axe mit WCAG 2.1 A und AA, Tastatur mit Menü und Sprunglink) und AK-9 (Cookies, Speicher, alle Anfragen).

### Festgelegter Vertrag für PR-02

Es gelten die Regeln aus dem Vertrag für PR-01 (Meldungen, Links, unbekannte Angaben, keine festen sichtbaren Texte). Import je Bauteil: `@codeslage/site-kit/<Name>.astro`.

| Bauteil | `data-kit` | Angaben (Pflicht) | Angaben (optional) |
| --- | --- | --- | --- |
| `Hero` | `hero` | `title` (als `h1`) | `text`, `image`, `action` (Link mit `label`, `href`), `id` |
| `Services` | `services` | `title` (als `h2`), `items` | `id` |
| `Gallery` | `gallery` | `images` | `title` (als `h2`), `id` |
| `Occasions` | `occasions` | `items` (Liste von Texten) | `title` (als `h2`), `intro`, `id` |

- Ein Eintrag in `Services.items` hat `title` (als `h3`) und optional `text`, `price`, `duration`, `image`. `price` und `duration` sind fertige Texte, das Kit rechnet und ergänzt nichts.
- Ein Bild hat `src` (Pfad der eigenen Seite) und `alt`, beide Pflicht. In `Gallery.images` kommt optional `caption` dazu.
- `id` macht den Abschnitt zum Ziel für Links im Menü. Erlaubt sind Kleinbuchstaben, Ziffern und Bindestrich, beginnend mit einem Buchstaben. Ohne `id` hat das Element mit `data-kit` kein `id`-Attribut.
- `Services.items`, `Gallery.images` und `Occasions.items` haben mindestens einen Eintrag, werden als Liste (`ul` mit je einem `li`) in der gelieferten Reihenfolge ausgegeben.
- Fehlt eine optionale Angabe, gibt es ihr Element nicht: ohne `image` kein `img`, ohne `action` kein `a`, ohne `title` keine Überschrift, ohne `caption` kein `figcaption`.
- Bilder ragen nicht aus ihrem Abschnitt und verschieben beim Laden nichts.

**Musterseite:** `/` zeigt in dieser Reihenfolge:

- `Hero` mit `title` „Papier mit Muster“, `text`, `image` (Alternativtext „Bunt bedruckte Karten“) und `action` „Angebot ansehen“ → `#angebot`.
- `Services` mit `id` `angebot`, `title` „Unser Angebot“ und den Einträgen „Karten“ (alle Angaben, `price` „ab 4 €“, `duration` „3 Tage“, Bild mit Alternativtext „Karte mit Wellen“), „Hefte“ (`text` und `price` „ab 9 €“) und „Beratung“ (nur `title`).
- `Gallery` mit `title` „Aus der Werkstatt“ und drei Bildern mit den Alternativtexten „Heft mit Punkten“, „Karte mit Linien“ und „Bogen mit Wellen“; nur das erste hat eine `caption`: „Punkte in zwei Farben“.
- `Occasions` mit `title` „Passt zu“, `intro` und den Stichworten „Geburtstag“, „Hochzeit“, „Einzug“.

`/minimal/` zeigt die vier Bauteile vor `LegalPage` nur mit Pflichtangaben: `Hero` „Muster aus der Natur“, `Services` „Was wir machen“ mit dem Eintrag „Karten“, `Gallery` mit einem Bild (Alternativtext „Karte mit Linien“), `Occasions` mit „Geburtstag“. Weil dort `Hero` und `LegalPage` zusammenkommen, hat diese Testseite ausnahmsweise zwei `h1`.

### Echte Angaben

- Im Kundenrepo: `angaben.beispiel.json` mit erfundenen Werten und Inhalte mit Platzhaltern wie `{{name}}`.
- Beim Inhaber: ein Ordner mit `angaben.json` und `bilder/`. Der Pfad kommt aus `SITE_PRIVATE_DIR` und muss außerhalb jedes Git-Repos liegen.
- `site-kit build` baut mit Beispielwerten. `site-kit build --echt` ersetzt durch echte Werte, prüft danach dieselben Schemas und schreibt nur nach `SITE_PRIVATE_DIR/build/<Prüfsumme>/`.
- `--echt` bricht ab, wenn eine CI erkannt wird, der Ordner in einem Repo liegt, ein Platzhalter fehlt oder übrig bleibt.
- `site-kit check-private` sucht die echten Werte und Bilder im Arbeitsverzeichnis und in der Git-Historie des Kundenrepos. Die Ausgabe nennt nur Angabe und Datei, nie den Wert. Git-Hooks in jedem Kundenrepo prüfen damit vor jedem Commit den vorgemerkten Inhalt und vor jedem Push die neuen Commits; ein Treffer bricht ab. Eine KI-Sitzung kommt nicht an den privaten Ordner. Sie darf deshalb lokal committen (der Hook meldet dann „nicht geprüft“), aber nicht pushen: Ohne den Ordner bricht der Push ab. In Kundenrepos pusht nur der Inhaber, nachdem `check-private` alle neuen Commits geprüft hat. Das gilt ab dem ersten Push.
- **Repos und CI (offener Befund aus #141):** In diesem Vorhaben kommen personenbezogene Inhalte dort gar nicht hin. Es gibt bewusst keinen Schalter, der das erlaubt (AK-18).
- **CI:** Kundenrepos haben einen Workflow für jeden PR und jeden Push auf `main`. Er baut nur mit Beispielwerten und führt Secret-Scan, `pnpm test:e2e` aus (Playwright, `test/site.spec.ts`), dazu `pnpm lighthouse` mit den vier Grenzwerten aus AK-8, und `pnpm test:unit` (Vitest, `test/guard.test.ts` für Hooks und CI, bei Pilotseite B auch `test/compare.test.ts` gegen einen Referenzstand mit Platzhaltern). GitHub Free kann `main` in privaten Repos nicht schützen (P1 in Plan 05), und ein bezahlter Tarif widerspräche AK-16. Nach Artikel III (ab v1.5.0) sperrt deshalb der Git-Hook direkte Pushes auf `main` (Nachweis je Repo: Push nach `main` scheitert, derselbe Commit auf einen Feature-Branch gelingt), dieselben Prüfungen laufen auch dort vor dem Push, und gemergt wird nur bei grünem Lauf. Ein Job `ci-ok` fasst die erwarteten Jobs zusammen: Build, Secret-Scan, Browser-Tests, Lighthouse, Unit-Tests und Code-Qualität nach Artikel XV (`pnpm lint`, `pnpm typecheck`, `pnpm knip`, `pnpm depcruise`, wie in `werkstatt`); fehlt einer oder wird er übersprungen, ist `ci-ok` rot und es wird nicht gemergt. Den Vergleich mit dem echten Referenzstand macht der Inhaber lokal. Ein Test mit erfundenen Kundendaten prüft Eingaben, Protokolle und Ergebnisse des Laufs.
- **KI-Nutzung:** Vor dem ersten KI-Aufruf in Stufe 3, also auch vor Testaufbau, Testentwurf und Ausweichmodellen, prüft der Inhaber, dass kostenpflichtige Zusatznutzung in beiden Abos ausgeschaltet ist. Jede Sitzung bekommt einen Eintrag mit Datum, Modell, Zweck und Zahl der Aufrufe, hier in `zeiten.md`, bei Kundenseiten im privaten Repo.
- Der Ordner ist für Cloud-KI gesperrt: Leseverbot in den Einstellungen und Ausschluss in der Sandbox, in beiden Werkzeugen. Schritt 4 prüft das mit einer erfundenen Datei. Hält die Sperre nicht, ist T-15 blockiert: Echte Daten kommen dann erst in eine getrennte Umgebung, die Cloud-KI nachweislich nicht lesen kann, z. B. ein eigenes Benutzerkonto auf dem Mac. Bis dahin arbeitet keine Cloud-Sitzung neben echten Daten. Die Befehle mit `--echt` führt in jedem Fall nur der Inhaber aus.

### Vorschau

- Eine eigene OpenTofu-Konfiguration `infra/tofu/previews/` mit eigenem, verschlüsseltem State legt je Kennung (`a`, `b`, dazu `test-a` und `test-b` mit getrennten Zugangslisten) Projekt, Domain, DNS und Access an. Mail-Listen liegen im privaten Ordner und stehen nie im Repo, in GitHub Secrets oder in der CI. Die CI liest weder diese Konfiguration mit echten Werten noch ihren State; der OpenTofu-Plan in `drift.yml` bleibt auf `infra/tofu/live` beschränkt. Drift der Vorschauen prüft der Inhaber lokal vor jedem echten Upload und nach jeder Änderung an Zugängen. Ohne Adresse gibt es keinen Zugang.
- `site-preview upload <Kennung> <Ordner>` zeigt Prüfsumme, Dateizahl und Zieladresse. Es kopiert den Stand zuerst in einen eigenen Ordner, bildet die Prüfsumme über diese Kopie und lädt nur sie hoch. Die Eingabe von Kennung und Prüfsumme gilt nur für diesen Stand; weicht die Kopie danach ab, bricht es ab.
- Vor der Freigabe prüft es den eingefrorenen Stand auf die Suchmaschinen-Sperre: `noindex` in jeder HTML-Datei und `X-Robots-Tag` in `_headers`. Ein Build für die SEO-Messung oder den Livegang wird abgelehnt.
- **Zweite Schranke im Stand selbst:** Das Werkzeug legt jedem Stand eine feste Pages Function bei. Sie liefert jede Datei nur aus, wenn die Anfrage ein gültiges, von Cloudflare Access signiertes Anmelde-Token für genau dieses Projekt trägt und der Anmeldedienst die Sitzung auf Nachfrage noch als gültig bestätigt, sonst `403`. Ohne eindeutige Antwort bleibt der Stand gesperrt, ein Entzug wirkt also auch hier. Ob die Nachfrage beendete Sitzungen zuverlässig erkennt, klärt T-20 als Erstes mit einem Versuch; falls nicht, liest die Function bei jedem Abruf eine Sperrliste je Projekt aus einem gemeinsamen Speicher bei Cloudflare (Workers KV, im kostenlosen Tarif). Sie gilt damit sofort für alle Stände, auch alte; Einträge sind Kennungen ohne Mail-Adresse und werden mit der Vorschau gelöscht. Damit ist ein Stand schon beim Sichtbarwerden geschützt, auch wenn eine Access-Regel fehlt oder sich während des Uploads ändert. Fehlt die Function oder ihre Projektkennung im eingefrorenen Stand, bricht der Upload ab. Sie braucht kein Paket, nur die eingebaute Web-Kryptografie.
- Den Upload führt nur der Inhaber aus. Der Token liegt im Schlüsselbund und wird bei jeder Nutzung einzeln freigegeben, nie in einer Datei oder Umgebungsvariable. So kann eine KI-Sitzung nicht selbst hochladen.
- Direkt vor jedem echten Upload und vor jedem neuen Kundenzugang prüft der Inhaber AVV, Verarbeitungsort, gültige Grundlage der Übermittlung und Löschfristen. Fehlt etwas oder ist die Grundlage weggefallen, bleiben beide gesperrt. Das Werkzeug fragt diese Bestätigung bei jedem echten Upload ab und bricht ohne sie ab, auch wenn ein früherer Stand schon hochgeladen ist.
- Vor jedem Upload prüft es, dass alle Adressen des Zielprojekts ohne Anmeldung gesperrt sind: eigene Domain, `pages.dev` und die Adressen einzelner Stände. Jede künftige Adresse eines Stands ist eine Unterdomain der `pages.dev`-Adresse des Projekts. Die Access-Anwendung schützt sie mit einem Platzhalter (`*.<projekt>.pages.dev`), also schon bevor sie entsteht. Das Werkzeug liest diese Regel direkt vor jedem Upload aus der API und bricht ab, wenn eigene Domain, `pages.dev`-Adresse oder Platzhalter fehlen eine Regel ohne Anmeldung durchlässt oder die Abfrage scheitert. Der Token darf dafür Access-Anwendungen und -Regeln lesen (ADR 0020). Echte Uploads sind außerdem erst möglich, wenn für dasselbe Projekt ein neuer Stand mit erfundenen Daten hochgeladen wurde und seine frisch erzeugte Adresse nachweislich gesperrt war; ändert sich die Access-Regel, auch durch einen neuen Kundenzugang, ist der Nachweis mit einem frisch hochgeladenen Stand neu nötig. Nach dem Upload ruft es zusätzlich jede Datei des neuen Stands auf allen Adressen ohne Anmeldung ab. Ist eine offen, löscht es genau diesen eben hochgeladenen Stand sofort selbst, prüft, dass er weg ist, und meldet den Fehler. Dieser Löschung stimmt der Inhaber bei jeder Freigabe vorab mit zu (Artikel V); der lokale Stand bleibt erhalten. Scheitert das Löschen, meldet es das deutlich und nennt den Befehl, mit dem der Inhaber das ganze Projekt entfernt. Dazu kommt es nur, wenn Access und die Schranke im Stand zugleich versagen.
- Fristen: Verantwortlich ist der Inhaber. Bei Livegang oder Abbruch trägt er das Datum ein und legt einen Kalendertermin nach 20 Tagen an. Abgebaut wird jede Vorschau über den Code wie in T-22: Kennung aus `infra/tofu/previews/` entfernen, Löschplan zeigen, Freigabe, anwenden, lokaler `tofu plan` ohne Abweichung, keine Adresse antwortet mehr. Das Runbook beschreibt die Schritte.
- **Löschfristen (offener Befund aus #141):**

| Daten                       | Frist                                                                                                                         |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Mail-Adresse des Zugangs    | bis zum Entzug, spätestens mit der Vorschau                                                                                   |
| Nutzereintrag in Access     | wird mit dem Entzug gelöscht                                                                                                  |
| Anmeldeprotokoll            | 24 Stunden im genutzten Tarif laut [Cloudflare](https://developers.cloudflare.com/cloudflare-one/insights/logs/); kein Export |
| Vorschau samt alten Ständen | spätestens 30 Tage nach Livegang oder Abbruch                                                                                 |

- **Tracking auf dem Server (offener Befund aus #141):** Es werden nur statische Dateien hochgeladen, keine Besuchsmessung und als einzige Function die Schranke für die Anmeldung. Sie speichert und protokolliert nichts. Ein Test prüft beides an der Konfiguration der Projekte. Die technischen Protokolle von Cloudflare stehen in `docs/dsgvo.md`; wir werten sie nicht aus. Dasselbe gilt später für die öffentliche Seite und steht in der Anleitung als Bedingung für den Livegang.

## Schritte (je ein PR)

### Schritt 1 – Fundament

Paket, Schemas, Integration, Theme, Grundgerüst, Kopf- und Fußbereich, Pflichttext, Musterseite mit zwei Themes, CI-Job „Site-Kit (E2E + Lighthouse)“ in `ci-ok`.

### Schritt 2 – Angebot zeigen

Einstieg, Leistungen, Galerie, Anlässe.

### Schritt 3 – Vertrauen und Kontakt

Ablauf, Über mich, Häufige Fragen, Kontakt. Danach ist die Musterseite vollständig.

### Schritt 4 – Echte Angaben, feste Fassung, Anleitung

Platzhalter, Prüfung auf echte Werte, Sperre für Cloud-KI, Anleitung. Nach dem Merge setzt der Inhaber den Tag `site-kit-v0.1.0`, oder Claude auf seinen Auftrag.

### Schritt 5 – Pilotseite A

Neues privates Repo mit Platzhaltern. Inhalte und Theme nach dem neuen Flyer, Sperre für Suchmaschinen aktiv.

### Schritt 6 – Geschützte Vorschau

Datenschutz-Einträge, Infrastruktur, Upload-Werkzeug, Runbook. Erst mit den Kennungen `test-a` und `test-b` und erfundenen Inhalten sowie Test-Zugängen prüfen, danach beide über den Code wieder abbauen. Kundenzugänge entstehen hier nicht, sondern erst in Schritt 8 nach der Datenschutz-Prüfung (T-28).

### Schritt 7 – Pilotseite B

Umstellung auf das Kit in einem neuen privaten Repo ohne alte Stände. Der Inhaber übernimmt den bestehenden Entwurf dorthin mit Platzhaltern, `check-private` muss grün sein. Erst danach arbeitet Cloud-KI daran. Den alten Stand für den Vergleich behält der Inhaber lokal. Was mit dem alten Repo passiert, entscheidet er getrennt (Artikel V).

### Schritt 8 – Nachweise

Probe der Anleitung durch eine Sitzung ohne Vorwissen, Kostenübersicht, manuelle Tests. Der Inhaber setzt echte Angaben lokal ein. Nach der Datenschutz-Prüfung legt er die Projekte `a` und `b` an, weist ihre Sperre mit erfundenen Daten nach und schaltet erst dann die Kundenzugänge frei. Danach gibt er je Pilotseite einen Stand frei und lädt ihn in die Vorschau. Danach Stufe 4.

## Teststrategie

| AK    | Testart                    | Wo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AK-1  | E2E                        | `apps/site-kit-demo/e2e/components.spec.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| AK-2  | CI, Review                 | Öffentlich-Scan; Unit-Test, dass Bauteile keinen festen sichtbaren Text enthalten                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| AK-3  | E2E                        | `apps/site-kit-demo/e2e/theme.spec.ts`: gleicher Inhalt, gleiche Bauteile in gleicher Reihenfolge, andere berechnete Farben und Schriften                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| AK-4  | Unit, Build                | `packages/site-kit/test/schema.test.ts`, `build-errors.test.ts`: fehlende Pflicht, ungültige Pflicht, ungültige optionale Angabe                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| AK-5  | E2E                        | `apps/site-kit-demo/e2e/optional.spec.ts`: Seite nur mit Pflichtangaben                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| AK-6  | E2E                        | `packages/site-kit/testing/`: 375 px und Desktop, Musterseite und Pilotseiten                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| AK-7  | E2E                        | `packages/site-kit/testing/`: axe und eigener Tastaturtest, jedes Theme                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| AK-8  | Lighthouse                 | Musterseite und beide Pilotseiten in der CI; SEO am Build mit `live: true`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| AK-9  | E2E, Infra, manuell        | alle Anfragen, Cookies, Speicher; `infra/tests/previews.test.ts` für Functions und Messung; Protokoll der Anmeldung                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| AK-10 | Unit, Integration          | `testing/pinned.js` prüft Tag und Commit; Versuch mit zwei Tags in einem Test-Repo: neue Fassung ändert die Seite nicht; echter Tag vor Pilotseite A                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| AK-11 | Review                     | Pilotseite A enthält keine Datei aus dem Kit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| AK-12 | E2E                        | Pilotseite A: Telefon, Mail, Profil mit Beispielwerten; derselbe Browser-Test lokal gegen den echten Build, Sollwerte aus dem privaten Ordner je Angabe, damit auch vertauschte Nummern auffallen, Ausgabe nur „ok“ oder Name der Angabe                                                                                                                                                                                                                                                                                                                                                                                                           |
| AK-13 | Skript, manuell            | Texte, Links, Reihenfolge vor und nach der Umstellung, Ausgabe ohne Inhalte; alle sichtbaren Abweichungen am Handy und Desktop bestätigt der Inhaber                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| AK-14 | E2E, manuell               | `noindex` in Seite und Header bei `live: false`; Freigabe liegt lokal vor                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| AK-15 | manuell                    | Protokoll einer Sitzung ohne Vorwissen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| AK-16 | Dokument                   | `docs/kosten.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| AK-17 | Infra, manuell             | `infra/tests/previews.test.ts` in zwei Teilen. Konfiguration (CI, ohne Zugangsdaten): Projekt, Domain und Platzhalter je Kennung in Access. Live, vollständig (T-22 im Test, T-28 und jeder weitere echte Upload lokal durch das Upload-Werkzeug): jede Datei aus der Dateiliste des hochgeladenen Stands ohne Anmeldung gesperrt, auf allen Adressen; null geprüfte Dateien oder eine fehlende Dateiliste sind ein Fehler. Live, dauerhaft (wöchentlich in `drift.yml`, ohne Token, Dateiliste und Kundendaten): Startseite und eine erfundene Adresse auf allen Adressarten gesperrt; Protokoll mit zwei Test-Zugängen und allen Fällen der Spec |
| AK-18 | Unit, Integration, manuell | `packages/site-kit/test/private.test.ts` mit erfundenen Kundendaten; Prüfliste je Bedingung aus `docs/dsgvo.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

## Abnahmetests

Nach `sdd-ablauf.md` schreibt ein anderes Modell die Tests vor der Umsetzung. Aufruf für Browser-Tests: `pnpm --filter @codeslage/site-kit-demo test:e2e`, für Unit-Tests `pnpm test`.

| PR    | Von außen prüfbar                                                                                                       | Eingabe → Ergebnis                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Reservierte Testpfade                                                                                                         |
| ----- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| PR-01 | `siteKit()`, `SiteLayout`, `SiteHeader`, `SiteFooter`, `LegalPage`; Seiten `/`, `/impressum/`, `/datenschutz/`          | fehlende Farbe → Build bricht mit `theme.<Angabe>` ab; `live: false` → `noindex`                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `packages/site-kit/test/schema.test.ts`, `build-errors.test.ts`; `apps/site-kit-demo/e2e/base.spec.ts`, `theme.spec.ts`       |
| PR-02 | Abschnitte mit `data-kit="hero"`, `services`, `gallery`, `occasions`                                                    | ohne Preis → kein leeres Element; ungültiger Bildlink → Build bricht ab                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `apps/site-kit-demo/e2e/offer.spec.ts`, `packages/site-kit/test/offer.test.ts`                                                |
| PR-03 | Abschnitte mit `data-kit="steps"`, `about`, `faq`, `contact`; vollständige Musterseite und Seite nur mit Pflichtangaben | ohne Telefon und Mail → Build bricht ab; Frage per Tastatur auf und zu                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `apps/site-kit-demo/e2e/components.spec.ts`, `optional.spec.ts`, `keyboard.spec.ts`, `packages/site-kit/test/contact.test.ts` |
| PR-04 | Befehle `site-kit build`, `build --echt`, `check-private`; `pinned`                                                     | `CI=1` und `--echt` → Abbruch ohne Ausgabe; echter Wert im Repo → Fehler ohne den Wert                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `packages/site-kit/test/private.test.ts`, `pinned.test.ts`                                                                    |
| PR-05 | Seiten von Pilotseite A mit Beispielwerten                                                                              | Telefonlink → `tel:` mit Beispielnummer; Kit-Fassung nicht festgelegt → Fehler                                                                                                                                                                                                                                                                                                                                                                                                                                                          | im Kundenrepo `test/site.spec.ts`, `test/guard.test.ts`                                                                       |
| PR-06 | `infra/tofu/previews/`, `site-preview upload`                                                                           | Abruf ohne Anmeldung → Weiterleitung zur Anmeldung, kein Inhalt; Datei nach der Freigabe geändert oder falsche Prüfsumme → kein Upload; Access-Abfrage verweigert oder Platzhalter fehlt → kein Upload; Build ohne Suchmaschinen-Sperre → kein Upload; offene Adresse nach dem Upload (erfundene Daten) → Stand sofort gelöscht; Access-Regel entfernt (erfundene Daten) → Stand antwortet `403`, auch mit dem Token einer beendeten Sitzung; Grundlage nach dem ersten Upload weggefallen, also nicht bestätigt → kein weiterer Upload | `infra/tests/previews.test.ts`, `tools/site-preview/test/upload.test.ts`                                                      |
| PR-07 | Seiten von Pilotseite B, Vergleichsskript                                                                               | Text fehlt oder Reihenfolge anders → Fehler mit Abschnitt, ohne Inhalt                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | im Kundenrepo `test/site.spec.ts`, `test/compare.test.ts`, `test/guard.test.ts`                                               |

PR-08 enthält Doku, Protokolle und eine Infrastruktur-Änderung: T-28 legt die Projekte `a` und `b` in `infra/tofu/previews/` an. Neuer Programmcode entsteht nicht. Es gelten der Konfigurationsteil von `previews.test.ts` aus PR-06 und die Live-Nachweise aus T-28.

## Risiken

| Risiko                                                    | Gegenmaßnahme                                                                                                               |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Cloud-KI liest trotz Sperre echte Angaben                 | Ordner außerhalb der Repos, Sperre mit erfundener Datei prüfen; hält sie nicht, keine echten Daten auf diesem Benutzerkonto |
| `check-private` übersieht umgeformte Werte                | Telefonnummern und Schreibweisen vereinheitlichen; Platzhalter bleiben Pflicht                                              |
| Ein Upload landet im falschen Projekt                     | Kennung und Adresse vor der Freigabe anzeigen, Prüfsumme eintippen                                                          |
| Vorschau ist vor dem Zugriffsschutz erreichbar            | Access und Projekt entstehen zusammen; Upload prüft die Sperre vorher                                                       |
| Entzug beendet laufende Sitzung nicht sofort              | Sitzung zusätzlich beenden, Fall mit Test-Zugang nachweisen                                                                 |
| Pilotseite A hat noch keine Fotos und kein Logo als Datei | Beispielbilder; echte Bilder setzt der Inhaber lokal ein (Frage 4 der Spec)                                                 |
| Pilotseite B sieht nach der Umstellung anders aus         | Vergleich durch Skript, sichtbare Abweichungen bestätigt der Inhaber                                                        |

## Schätzung

Soll: rund 8 Stunden Arbeitszeit der KI-Modelle für das ganze Vorhaben, ohne Wartezeit und ohne die Schritte des Inhabers. Das ist eine Annahme; für dieses Vorgehen gibt es noch keine Vergleichswerte.

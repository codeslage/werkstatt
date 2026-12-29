# 11 – Site-Kit: Plan

> Status: **Freigegeben** am 2026-12-27 vom Inhaber im Chat: Plan, Tasks und Modellwahl gemeinsam. **Gekürzt am 2026-12-28 auf Wunsch des Inhabers, gekürzte Fassung am selben Tag freigegeben**
> Stand: 2026-12-28
> Bezug: `spec.md` (Status: Freigegeben), `CONSTITUTION.md` (v1.5.0), ADR 0014, ADR 0019, ADR 0020
> SDD-Stufe: 2 Plan

## Technischer Ansatz

- **Kit:** `packages/site-kit` mit Astro-Bauteilen als Quelltext, ohne ausgeliefertes JavaScript (ADR 0014). Kundenseiten binden es per Git-Tag ein (ADR 0019).
- **Musterseite:** `apps/site-kit-demo` mit erfundenen Inhalten und zwei Themes. Sie wird nur lokal und in der CI gebaut, nicht veröffentlicht.
- **Prüfung der Inhalte:** Jedes Bauteil prüft seine Angaben mit einem Schema (`astro/zod`, in Astro enthalten). Fehler brechen den Build ab und nennen Bauteil und Angabe.
- **Echte Angaben:** Im Kundenrepo stehen Beispielwerte. Echte Werte und Bilder liegen in einem Ordner außerhalb jedes Repos und werden nur beim lokalen Bauen eingesetzt.
- **Vorschau:** Cloudflare Pages hinter Access, je Kunde getrennt. Der Inhaber gibt jeden Stand durch den Upload frei (ADR 0020).

Neue Abhängigkeiten im Repo: keine neuen Pakete. Astro, Playwright, axe, Lighthouse CI und `wrangler` sind bereits im Einsatz (`apps/web`); Kit und Musterseite nutzen dieselben Versionen.

## Bausteine & Struktur

| Baustein                               | Aufgabe                                                                                          |
| -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `packages/site-kit/src/components/`    | die Bauteile aus der Spec, je eine `.astro`-Datei                                                |
| `packages/site-kit/src/schema/`        | Schema je Bauteil und für das Theme, `parseProps` mit einheitlicher Fehlermeldung                |
| `packages/site-kit/src/integration.js` | Astro-Integration: prüft Einstellungen, erzeugt `/theme.css`, setzt die Sperre für Suchmaschinen |
| `packages/site-kit/src/private/`       | echte Angaben beim lokalen Bauen laden, vor dem Push nach ihnen suchen                           |
| `packages/site-kit/testing/`           | gemeinsame Browser-Prüfungen für Musterseite und Kundenseiten                                    |
| `apps/site-kit-demo/`                  | Musterseite, zwei Themes, Browser-Tests, Lighthouse                                              |
| `tools/site-preview/`                  | ein kleines Skript: Sperre prüfen, Entwurf hochladen, Sperre erneut prüfen                       |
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
| Kontakt                | `Contact`                  | mindestens Telefon oder Mail    | weitere Links, z. B. Profil   |
| Rahmen für Pflichttext | `LegalPage`                | Titel, Text                     | Stand                         |

- Unbekannte Angaben sind Fehler. Links sind nur mit `https:`, `mailto:`, `tel:` oder als Pfad der eigenen Seite erlaubt.
- Fehlermeldung: `site-kit: <Bauteil>.<Angabe>: <Grund>`, ohne den eingegebenen Wert, damit keine Kundendaten in Protokolle geraten.
- Menü und Fragen nutzen HTML-Elemente mit eingebauter Tastaturbedienung (`details`, `summary`), also kein JavaScript.
- Das Kit enthält keine festen sichtbaren Texte. Auch Beschriftungen wie „Menü“ kommen von der Seite.

### Festgelegter Vertrag für PR-01

Module, die eine Kundenseite direkt aus `node_modules` lädt (`astro.config`, Playwright), sind JavaScript mit geprüften JSDoc-Typen: Node führt TypeScript dort nicht aus. Bauteile bleiben `.astro`-Dateien.

**Schema** (`@codeslage/site-kit/schema`): `parseProps(bauteil, angaben)` und `parseTheme(theme)` geben die geprüften Angaben zurück oder werfen einen `Error`. Die Meldung hat je Fehler eine Zeile `site-kit: <Bauteil>.<Angabe>: <Grund>`, Listen mit Index, z. B. `site-kit: SiteHeader.links.0.href: …`, beim Theme `site-kit: theme.colors.accent: …`. Eingegebene Werte stehen nicht in der Meldung. Leere Texte gelten als ungültig, unbekannte Angaben auch. Bei einer unbekannten Angabe nennt die Meldung nur den bekannten Pfad und die dort erlaubten Namen, nie den fremden Namen, weil er Kundendaten enthalten kann: `site-kit: LegalPage: unbekannte Angabe, erlaubt sind title, text, updated`. Pflichttexte mit versteckten Inhalten (`hidden`, `<template>`) lehnt der Build ab (`LegalPage.text`).

**Theme:** `colors` mit `background`, `surface`, `text`, `textMuted`, `accent`, `onAccent`, `border` (je sechs Hex-Stellen, z. B. `#1a2b3c`), `fonts` mit `heading`, `body` (Schriftliste als Text), `spacing` mit `section`, `gap` und dazu `radius` (Zahl mit `rem` oder `px`, `radius` auch `0`). Alles ist Pflicht.

**Integration:** `siteKit({ theme, live })`, `live` ist optional (`false`). Sie erzeugt `/theme.css` mit den Variablen `--kit-color-background`, `--kit-color-surface`, `--kit-color-text`, `--kit-color-text-muted`, `--kit-color-accent`, `--kit-color-on-accent`, `--kit-color-border`, `--kit-font-heading`, `--kit-font-body`, `--kit-space-section`, `--kit-space-gap`, `--kit-radius` auf `:root`. Bei `live: false` steht in jeder Seite `<meta name="robots" content="noindex">`, und `_headers` im Build enthält für `/*` die Zeile `X-Robots-Tag: noindex`; eigene Einträge aus `public/_headers` bleiben erhalten. Bei `live: true` fehlt beides. `robots.txt` erzeugt sie nur bei `live: true` (Vertrag für PR-05).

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

| Bauteil     | `data-kit`  | Angaben (Pflicht)           | Angaben (optional)                                         |
| ----------- | ----------- | --------------------------- | ---------------------------------------------------------- |
| `Hero`      | `hero`      | `title` (als `h1`)          | `text`, `image`, `action` (Link mit `label`, `href`), `id` |
| `Services`  | `services`  | `title` (als `h2`), `items` | `id`                                                       |
| `Gallery`   | `gallery`   | `images`                    | `title` (als `h2`), `id`                                   |
| `Occasions` | `occasions` | `items` (Liste von Texten)  | `title` (als `h2`), `intro`, `id`                          |

- Ein Eintrag in `Services.items` hat `title` (als `h3`) und optional `text`, `price`, `duration`, `image`. `price` und `duration` sind fertige Texte, das Kit rechnet und ergänzt nichts.
- Ein Bild hat `src` (Pfad der eigenen Seite) und `alt`, beide Pflicht. In `Gallery.images` kommt optional `caption` dazu.
- `id` macht den Abschnitt zum Ziel für Links im Menü. Erlaubt sind Kleinbuchstaben, Ziffern und Bindestrich, beginnend mit einem Buchstaben. Das Kit belegt `inhalt` und alles mit `kit-` am Anfang selbst; solche Werte sind ungültig. Dass keine `id` auf einer Seite doppelt vorkommt, prüfen die gemeinsamen Browser-Tests. Ohne `id` hat das Element mit `data-kit` kein `id`-Attribut.
- `Services.items`, `Gallery.images` und `Occasions.items` haben mindestens einen Eintrag, werden als Liste (`ul` mit je einem `li`) in der gelieferten Reihenfolge ausgegeben.
- Fehlt eine optionale Angabe, gibt es ihr Element nicht: ohne `image` kein `img`, ohne `action` kein `a`, ohne `title` keine Überschrift, ohne `caption` kein `figcaption`.
- Bilder ragen nicht aus ihrem Abschnitt und verschieben beim Laden nichts.

**Musterseite:** `/` zeigt in dieser Reihenfolge:

- `Hero` mit `title` „Papier mit Muster“, `text`, `image` (Alternativtext „Bunt bedruckte Karten“) und `action` „Angebot ansehen“ → `#angebot`.
- `Services` mit `id` `angebot`, `title` „Unser Angebot“ und den Einträgen „Karten“ (alle Angaben, `price` „ab 4 €“, `duration` „3 Tage“, Bild mit Alternativtext „Karte mit Wellen“), „Hefte“ (`text` und `price` „ab 9 €“) und „Beratung“ (nur `title`).
- `Gallery` mit `title` „Aus der Werkstatt“ und drei Bildern mit den Alternativtexten „Heft mit Punkten“, „Karte mit Linien“ und „Bogen mit Wellen“; nur das erste hat eine `caption`: „Punkte in zwei Farben“.
- `Occasions` mit `title` „Passt zu“, `intro` und den Stichworten „Geburtstag“, „Hochzeit“, „Einzug“.

`/minimal/` zeigt die vier Bauteile vor `LegalPage` nur mit Pflichtangaben: `Hero` „Muster aus der Natur“, `Services` „Was wir machen“ mit dem Eintrag „Karten“, `Gallery` mit einem Bild (Alternativtext „Karte mit Linien“), `Occasions` mit „Geburtstag“. Weil dort `Hero` und `LegalPage` zusammenkommen, hat diese Testseite ausnahmsweise zwei `h1`.

### Festgelegter Vertrag für PR-03

Es gelten die Regeln aus PR-01 und PR-02, auch für `id`, Bilder und Überschriften (`title` als `h2`).

| Bauteil   | `data-kit` | Angaben (Pflicht)               | Angaben (optional)              |
| --------- | ---------- | ------------------------------- | ------------------------------- |
| `Steps`   | `steps`    | `items`                         | `title`, `intro`, `id`          |
| `About`   | `about`    | `paragraphs` (Liste von Texten) | `title`, `image`, `id`          |
| `Faq`     | `faq`      | `items`                         | `title`, `intro`, `id`          |
| `Contact` | `contact`  | mindestens `phone` oder `mail`  | `title`, `intro`, `links`, `id` |

- `Steps.items`: Eintrag mit `title` (als `h3`) und optional `text`, ausgegeben als nummerierte Liste (`ol` mit `li`).
- `About.paragraphs`: je Text ein `p`.
- `Faq.items`: Eintrag mit `question` und `answer`, je ein `details` mit `summary`. Anfangs sind alle zu. Klick, Enter und Leertaste öffnen und schließen, der Fokus bleibt auf der Frage.
- `Contact`: `phone` und `mail` haben `label` und `href`. `phone.href` ist nur mit `tel:` gültig, `mail.href` nur mit `mailto:`. `links` ist eine Liste von Links wie im Kopf. Fehlen `phone` und `mail`, lautet die Meldung `site-kit: Contact: braucht mindestens phone oder mail`. Ausgabe als `ul`, je Weg ein `li` mit einem `a`, Reihenfolge Telefon, Mail, weitere Links.

**Musterseite:** `/` zeigt nach `Occasions` in dieser Reihenfolge:

- `Steps` mit `title` „So läuft es ab“, `intro` und den Schritten „Anfragen“, „Gestalten“, „Abholen“; nur die ersten beiden haben einen `text`.
- `About` mit `title` „Über den Musterladen“, zwei Absätzen und Bild (Alternativtext „Tisch mit Papier“).
- `Faq` mit `title` „Häufige Fragen“, `intro` und den Fragen „Wie lange dauert es?“ und „Kann ich Muster ansehen?“.
- `Contact` mit `title` „Kontakt“, `intro`, Telefon „030 23125 000“ → `tel:+493023125000`, Mail „hallo@example.com“ → `mailto:hallo@example.com` und einem Link „Profil“ → `https://beispiel.example/profil`.

`/minimal/` zeigt sie nach `Occasions` und vor `LegalPage` nur mit Pflichtangaben: Schritt „Anfragen“, ein Absatz, eine Frage „Wie lange dauert es?“, nur das Telefon wie oben.

**Echte Angaben** (Umgebungsvariable `SITE_PRIVATE_DIR`, im Folgenden „privater Ordner“ mit `angaben.json` und optional `bilder/`):

- `loadDetails(pfad)` aus `@codeslage/site-kit/private` liest ohne `SITE_PRIVATE_DIR` die JSON-Datei unter `pfad` (relativ zum Arbeitsverzeichnis) und gibt ihren Inhalt zurück, sonst den Inhalt von `angaben.json`. Der Aufruf ist synchron.
- Beide Dateien müssen genau dieselben Angaben haben. Fehlende und überzählige führen zu einem `Error` mit je einer Zeile `site-kit: angaben.json: <Pfad mit Punkten>: fehlt` oder `site-kit: angaben.json: <Elternpfad>: unbekannte Angabe`, ohne den fremden Namen, weil er selbst eine echte Angabe sein kann. Listenplätze stehen als Zahl im Pfad (`services.1.text`). Bei Listen zählt nur, dass jeder Eintrag die Angaben des ersten Beispieleintrags hat; die Länge ist frei. Werte stehen nie in der Meldung.
- Mit `SITE_PRIVATE_DIR` schreibt `siteKit()` den Build nur nach `<privater Ordner>/build/` und legt `bilder/` als `/bilder/` darüber. Gleichnamige Beispielbilder werden ersetzt. Im Projekt entsteht kein `dist/`.
- `loadDetails` und `siteKit()` werfen einen Fehler, wenn `SITE_PRIVATE_DIR` gesetzt ist und `CI` nicht leer ist, der Ordner fehlt oder in einem Git-Repo liegt (auch über einen Verweis). Es entsteht kein Build.

**Prüfung vor dem Push:** `site-kit-check-push` (Datei `packages/site-kit/src/private/check-push.js`) ist der `pre-push`-Hook eines Kundenrepos. Git startet ihn im Repo mit Name und Adresse des Ziels als Argumente und je Zeile `<lokaler Ref> <lokaler Commit> <Ziel-Ref> <Ziel-Commit>` auf der Standardeingabe.

- Er bricht mit Exit-Code 1 ab bei einem Ziel `refs/heads/main`, ohne gültigen privaten Ordner und bei einem Treffer; sonst Exit-Code 0. Das Löschen eines Branches (lokaler Commit nur Nullen) prüft er nicht auf Treffer.
- Gesucht wird in allen Dateien aller Commits, die das Ziel noch nicht hat, auch wenn ein späterer Commit sie wieder entfernt, dazu in Commit-Nachrichten und Dateinamen.
- Gesucht werden alle Texte aus `angaben.json` ab 4 Zeichen, die nicht auch in `angaben.beispiel.json` (im Hauptordner des Repos) an derselben Stelle stehen, ohne Rücksicht auf Groß- und Kleinschreibung. Telefonnummern werden auch in anderer Schreibweise gefunden (andere Trennzeichen, `+49` statt `0`). Bilder aus `bilder/` werden am unveränderten Dateiinhalt erkannt.
- Die Meldung nennt je Treffer nur Angabe und Datei, z. B. `site-kit: kontakt.telefon steht in src/pages/index.astro` oder `site-kit: bilder/portrait.jpg steht in public/photo.jpg`; bei Nachrichten `Commit-Nachricht`. Enthält der Pfad selbst eine echte Angabe, nennt sie statt der Datei nur `einem Dateinamen`. Werte stehen nie darin.

### Festgelegter Vertrag für PR-05 (Auffindbarkeit)

Ziel: Suchmaschinen und KI-Assistenten verstehen, wer was wo anbietet. Eine gute Platzierung kann das nicht garantieren; den größten Anteil haben klare Texte auf der Seite.

- `SiteLayout` bekommt optional `business`: `name`, `description`, `areaServed` (Liste von Orten oder Gebieten) sind Pflicht; optional sind `telephone`, `email`, `address` (`street`, `postalCode`, `city`, alle Pflicht), `image` (Pfad der eigenen Seite), `priceRange` und `profiles` (Liste von `https:`-Links). Leere Texte und Listen, unbekannte Angaben und eine `telephone` oder `email` in falscher Form sind Fehler wie bei anderen Angaben. `telephone` steht international (`+4930…`, nur Ziffern nach dem Plus).
- Daraus entsteht im `<head>` genau ein `<script type="application/ld+json">` mit `@context` `https://schema.org`, `@type` `LocalBusiness`, `url` (Startseite, absolut), `image` absolut, `address` als `PostalAddress` mit `streetAddress`, `postalCode`, `addressLocality`, `addressCountry` `DE`, `sameAs` aus `profiles`. Fehlende Angaben fehlen auch dort. `<` steht darin nur als `<`, damit ein Text das Element nicht beenden kann. Ohne `business` gibt es das Element nicht.
- Bei `live: true` erzeugt `siteKit()` im Build `sitemap.xml` mit den absoluten Adressen aller Seiten ohne `404.html` und ohne Seiten mit `noindex`, alphabetisch, und, falls es keine eigene gibt, `robots.txt` mit `User-agent: *`, `Allow: /` und `Sitemap: <absolute Adresse>`. Ohne `site` in der Astro-Konfiguration bricht der Build mit `site-kit: site fehlt in der Astro-Konfiguration` ab. Bei `live: false` entsteht keine der beiden Dateien; eine eigene `robots.txt` oder `sitemap.xml` aus `public/` bleibt immer unverändert.

**Musterseite:** Alle Seiten außer `/minimal/` übergeben `business`: `name` „Musterladen“, `areaServed` „Musterstadt“ und „Musterdorf“, `telephone` `+493023125000`, `email` `hallo@example.com`, `address` (Musterweg 1, 12345 Musterstadt), `image` `/cards.svg`, `priceRange` „ab 4 €“, `profiles` mit `https://beispiel.example/profil`.

### Festgelegter Vertrag für PR-06 (Vorschau)

**Infrastruktur** (`infra/tofu/previews/`, eigener State `previews.tfstate`): Variable `preview_emails` ordnet jeder Kennung (`a`, `b`) mindestens eine Mail-Adresse zu. Je Kennung entstehen Pages-Projekt `codeslage-vorschau-<kennung>`, Domain und DNS-Eintrag `vorschau-<kennung>.codeslage.de` (mit der freiwilligen Variable `preview_names` stattdessen `vorschau-<name>.codeslage.de`; Namen sind eindeutig, auch gegenüber den Standardnamen), eine Access-Regel mit genau diesen Adressen und eine Access-Anwendung für Domain, `pages.dev`-Adresse und `*.<pages.dev-Adresse>`, Sitzung 7 Tage. Keine Web Analytics, keine Functions. Kennung entfernen löscht alles davon.

**Upload** (`tools/site-preview`, Aufruf `pnpm site-preview upload <a|b> <ordner> [stil]`): `stil` ist ein Name aus Kleinbuchstaben, Ziffern und Bindestrich, z. B. `creme`; der Stand liegt dann unter `https://<stil>.<pages.dev-Adresse>`, ohne `stil` unter der eigenen Domain. `src/upload.ts` exportiert `checkBuild(ordner)` und `upload(eingabe, umgebung)`:

- `checkBuild(ordner): Promise<string[]>` nennt je Problem eine Zeile, leer heißt gültig. Probleme: keine `index.html`; eine `.html`-Datei (auch in Unterordnern) ohne `<meta name="robots" content="noindex">`; `_headers` fehlt oder hat im Block `/*` kein `X-Robots-Tag: noindex`; `_worker.js` oder ein Ordner `functions` ist dabei. Zeilen nennen den Pfad relativ zum Ordner.
- `upload({ id, dir, style }, { fetch, pagesHost, domain, confirm, deploy })` mit
  - `pagesHost(projekt): Promise<string>` liefert die `pages.dev`-Adresse des Projekts ohne `https://`,
  - `domain(projekt): Promise<string>` liefert die eigene Domain des Projekts ohne `https://` und wirft, wenn es nicht genau eine der Form `vorschau-<name>.codeslage.de` gibt,
  - `confirm(text): Promise<boolean>` fragt den Inhaber,
  - `deploy({ project, dir, branch }): Promise<string>` lädt hoch und liefert die Adresse des neuen Stands (`https://<hash>.<pages.dev-Adresse>`). `branch` ist `stil` oder `main`.
- Reihenfolge: `checkBuild`, dann Sperre auf Domain, `pages.dev`-Adresse und einer erfundenen, bei jedem Aufruf anderen Unteradresse prüfen, dann `confirm` mit Ordner und Zieladresse im Text, dann `deploy`, dann Sperre an der neuen Adresse, an der Zieladresse und an der eigenen Domain prüfen, je für `/` und, falls vorhanden, ein Bild aus dem Ordner.
- Gesperrt heißt: ohne Folgen von Umleitungen antwortet die Adresse mit einer Umleitung (301, 302, 303, 307, 308) auf `https://<name>.cloudflareaccess.com/cdn-cgi/access/login…` oder mit 401 oder 403. Alles andere, auch ein Netzfehler, 404 oder 5xx, gilt vor dem Upload als „nicht nachgewiesen“ und bricht ab.
- Bei einem Problem vor dem Upload wirft `upload` einen `Error` und ruft `deploy` nie auf. Lehnt `confirm` ab, wirft es `Abgebrochen`. Ist nach dem Upload eine Adresse nicht gesperrt, wirft es einen `Error`, der mit `ACHTUNG` beginnt, die Adresse nennt und sagt, dass der Stand sofort gelöscht werden muss.
- Der Ordner wird nach dem Upload nicht mehr gelesen; ein auskommentiertes `noindex` zählt nicht.
- Auch ein Netzfehler, 404 oder 5xx nach dem Upload gilt als nicht gesperrt.
- Erfolg liefert `{ url }` mit der Zieladresse.
- Unbekannte Kennung oder ungültiger `stil`, auch ein leerer oder `main`, werfen vor jedem Netzaufruf.

### Echte Angaben

- Im Kundenrepo: `angaben.beispiel.json` mit erfundenen Werten und Beispielbilder.
- Beim Inhaber: ein Ordner mit `angaben.json` und `bilder/`. Der Pfad kommt aus `SITE_PRIVATE_DIR` und liegt außerhalb jedes Git-Repos.
- **Laden:** Eine Funktion des Kits liest die Angaben, ohne `SITE_PRIVATE_DIR` die Beispielwerte, sonst die echten. Beide Dateien müssen dieselben Angaben enthalten, danach prüfen die Schemas der Bauteile. Mit echten Werten schreibt der Build nur in den privaten Ordner. In der CI oder mit einem Ordner innerhalb eines Repos bricht er ab.
- **Prüfung vor dem Push:** Ein Git-Hook sucht die echten Werte und Bilder in den neuen Commits. Die Meldung nennt nur Angabe und Datei. Ohne privaten Ordner oder bei einem Treffer bricht der Push ab, direkte Pushes auf `main` ebenso (Artikel III). In Kundenrepos pusht nur der Inhaber.
- **Cloud-KI und echte Angaben:** Pilotseite A hat zugestimmt, ihre Inhalte werden ohnehin veröffentlicht. Der Inhaber hat deshalb am 2026-12-28 entschieden, dass Cloud-KI sie im privaten Ordner lesen und einsetzen darf. Eine technische Sperre entfällt. Die Ausnahme in `docs/dsgvo.md` gilt weiter: keine Daten anderer Personen, nichts Unveröffentlichtes, Löschfristen. Ohne Zustimmung bleibt es bei Beispielwerten.
- **CI der Kundenrepos:** Sie baut nur mit Beispielwerten und nutzt die vorhandenen CI-Bausteine aus `werkstatt` (Secret-Scan, Code-Qualität), dazu die gemeinsamen Browser-Prüfungen und Lighthouse. Ein Job `ci-ok` setzt Secret-Scan, Code-Qualität, Build, Browser-Prüfungen und Lighthouse voraus und ist rot, wenn einer davon scheitert oder übersprungen wird. Das Review prüft die Liste einmal je Repo. Gemergt wird nur, wenn `ci-ok` grün ist.

### Vorschau

- `infra/tofu/previews/` mit eigenem, verschlüsseltem State legt je Kennung (`a`, `b`) Projekt, Domain, DNS und Access an. Mail-Listen liegen im privaten Ordner, nie im Repo oder in der CI. Angewendet wird nur lokal durch den Inhaber.
- Access schützt eigene Domain, `pages.dev`-Adresse und mit einem Platzhalter alle Adressen einzelner Stände, jeweils für alle Pfade und damit jede Datei. Anmeldung per Einmal-Code, Sitzung 7 Tage.
- **Upload-Skript:** Es bricht ab, wenn `noindex` in einer HTML-Datei oder `X-Robots-Tag: noindex` für `/*` in `_headers` fehlt oder eine Adresse ohne Anmeldung antwortet. Dazu gehört eine erfundene Stand-Adresse, damit auch der Platzhalter geprüft ist. Dann zeigt es Ordner und Ziel, fragt nach und lädt mit `wrangler` hoch. Danach prüft es die Sperre auch an der neuen Adresse des Stands. Ist sie offen, meldet es das deutlich und nennt den Befehl zum Löschen.
- Den Upload führt nur der Inhaber aus. Der Token liegt in seinem Schlüsselbund.
- **Probe vor den ersten echten Daten:** beide Projekte mit erfundenen Inhalten und zwei Test-Adressen füllen. Prüfen, dass jeder nur seinen Entwurf sieht, ein Entzug auch bei laufender Sitzung wirkt, ein alter Stand nach dem Löschen nicht mehr abrufbar ist und die Anmeldung nur technisch nötige Cookies setzt, sonst nichts speichert und nichts Fremdes lädt (AK-9).
- **Akzeptiertes Risiko:** Es gibt nur eine Schranke. Ist Access falsch eingestellt, wäre ein Entwurf offen, bis das Skript oder der Inhaber es bemerkt. Der Inhaber hat dem am 2026-12-28 für die beiden Pilotseiten zugestimmt. Vor bezahlten Aufträgen wird neu entschieden.
- **Löschfristen:**

| Daten                                      | Frist                                                                                                                         |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Mail-Adresse des Zugangs und Nutzereintrag | bis zum Entzug, spätestens mit der Vorschau                                                                                   |
| Anmeldeprotokoll                           | 24 Stunden im genutzten Tarif laut [Cloudflare](https://developers.cloudflare.com/cloudflare-one/insights/logs/); kein Export |
| Vorschau samt alten Ständen                | spätestens 30 Tage nach Livegang oder Abbruch, mit Kalendertermin beim Inhaber                                                |

- **Kein Tracking:** nur statische Dateien, keine Besuchsmessung, keine Functions. Die technischen Protokolle von Cloudflare stehen in `docs/dsgvo.md`.

## Schritte (je ein PR)

### Schritt 1 – Fundament

Paket, Schemas, Integration, Theme, Grundgerüst, Kopf- und Fußbereich, Pflichttext, Musterseite mit zwei Themes, CI-Job „Site-Kit (E2E + Lighthouse)“ in `ci-ok`.

### Schritt 2 – Angebot zeigen

Einstieg, Leistungen, Galerie, Anlässe.

### Schritt 3 – Restliche Bauteile und echte Angaben (PR-03)

Ablauf, Über mich, Häufige Fragen, Kontakt. Dazu das Laden der echten Angaben und die Prüfung vor dem Push. Danach setzt Claude im Auftrag des Inhabers den Tag `site-kit-v0.1.0`.

### Schritt 4 – Pilotseite A (PR-04)

Neues privates Repo mit Beispielwerten. Inhalte und Theme nach dem Flyer, Sperre für Suchmaschinen aktiv. Mehrere Seiten statt einer langen (Vorgabe in der Spec); oben auf jeder Seite steht `Hero` als Überschrift, außer bei Impressum und Datenschutz: Dort bringt `LegalPage` sie mit. Den Seitenplan legt Claude dem Inhaber vor dem Bau vor. Die Musterseite bleibt ein Katalog aller Bauteile auf einer Seite.

### Schritt 5 – Auffindbarkeit (PR-05)

Unternehmensdaten für Suchmaschinen und KI-Assistenten, Sitemap und `robots.txt` (AK-19).

### Schritt 6 – Geschützte Vorschau und Anleitung (PR-06)

Datenschutz-Einträge, Infrastruktur, Upload-Skript und eine Anleitung, die auf den Erfahrungen mit Pilotseite A beruht. Nach der Probe mit erfundenen Inhalten lädt der Inhaber den echten Entwurf von Pilotseite A hoch.

### Schritt 7 – Pilotseite B (PR-07)

Umstellung in einem neuen privaten Repo ohne alte Stände, durch eine frische Sitzung nur nach der Anleitung. Der Inhaber ersetzt vorher die echten Angaben durch Beispielwerte, vergleicht am Ende alt und neu und lädt den echten Entwurf hoch. Was mit dem alten Repo passiert, entscheidet er getrennt (Artikel V). Danach Stufe 4.

### Review

Je PR ein Review und nach den Korrekturen eine Nachprüfung. Danach blockieren nur Befunde mit einem Fehler, der im aktuellen Stand wirklich auftritt. Fehlt einem AK jeder Nachweis, bleibt das ein Blocker (Artikel II). Weitere denkbare Testfälle zu richtigem Code sind 🟡 (`code-review.md`, „Schweregrade“).

## Teststrategie

| AK    | Testart          | Wo                                                                                                                                        |
| ----- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| AK-1  | E2E              | `apps/site-kit-demo/e2e/components.spec.ts`                                                                                               |
| AK-2  | CI, Review       | Öffentlich-Scan; Unit-Test, dass Bauteile keinen festen sichtbaren Text enthalten                                                         |
| AK-3  | E2E              | `apps/site-kit-demo/e2e/theme.spec.ts`: gleicher Inhalt, gleiche Bauteile in gleicher Reihenfolge, andere berechnete Farben und Schriften |
| AK-4  | Unit, Build      | `packages/site-kit/test/schema.test.ts`, `build-errors.test.ts`: fehlende Pflicht, ungültige Pflicht, ungültige optionale Angabe          |
| AK-5  | E2E              | `apps/site-kit-demo/e2e/optional.spec.ts`: Seite nur mit Pflichtangaben                                                                   |
| AK-6  | E2E              | `packages/site-kit/testing/`: 375 px und Desktop, Musterseite und Pilotseiten                                                             |
| AK-7  | E2E              | `packages/site-kit/testing/`: axe und eigener Tastaturtest, jedes Theme                                                                   |
| AK-8  | Lighthouse       | Musterseite und beide Pilotseiten in der CI; SEO am Build mit `live: true`                                                                |
| AK-9  | E2E, manuell     | alle Anfragen, Cookies, Speicher; Anmeldung der Vorschau einmal von Hand                                                                  |
| AK-10 | Review           | Tag in `package.json` und Commit im Lockfile der Kundenrepos                                                                              |
| AK-11 | Review           | Pilotseite A enthält keine Datei aus dem Kit                                                                                              |
| AK-12 | E2E, manuell     | Pilotseite A mit Beispielwerten; echte Links klickt der Inhaber vor dem Upload einmal an                                                  |
| AK-13 | manuell          | der Inhaber vergleicht beide Stände lokal nebeneinander, am Handy und Desktop                                                             |
| AK-14 | E2E, manuell     | `noindex` in Seite und Header bei `live: false`; Freigabe liegt lokal vor                                                                 |
| AK-15 | manuell          | Protokoll der Umstellung von Pilotseite B                                                                                                 |
| AK-16 | Dokument         | `docs/kosten.md`                                                                                                                          |
| AK-17 | Skript, manuell  | Prüfung der Sperre im Upload-Skript; Probe mit erfundenen Inhalten und zwei Test-Adressen, protokolliert                                  |
| AK-18 | Unit, manuell    | `packages/site-kit/test/private.test.ts` mit erfundenen Angaben; kurze Prüfliste in der Anleitung                                         |
| AK-19 | Unit, Build, E2E | `packages/site-kit/test/discovery.test.ts`, `apps/site-kit-demo/e2e/discovery.spec.ts`                                                    |

## Abnahmetests

Nach `sdd-ablauf.md` schreibt ein anderes Modell die Tests vor der Umsetzung. Aufruf für Browser-Tests: `pnpm --filter @codeslage/site-kit-demo test:e2e`, für Unit-Tests `pnpm test`.

| PR    | Von außen prüfbar                                                                                                                                                | Eingabe → Ergebnis                                                                                                                                                        | Reservierte Testpfade                                                                                                                            |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| PR-01 | `siteKit()`, `SiteLayout`, `SiteHeader`, `SiteFooter`, `LegalPage`; Seiten `/`, `/impressum/`, `/datenschutz/`                                                   | fehlende Farbe → Build bricht mit `theme.<Angabe>` ab; `live: false` → `noindex`                                                                                          | `packages/site-kit/test/schema.test.ts`, `build-errors.test.ts`; `apps/site-kit-demo/e2e/base.spec.ts`, `theme.spec.ts`                          |
| PR-02 | Abschnitte mit `data-kit="hero"`, `services`, `gallery`, `occasions`                                                                                             | ohne Preis → kein leeres Element; ungültiger Bildlink → Build bricht ab                                                                                                   | `apps/site-kit-demo/e2e/offer.spec.ts`, `packages/site-kit/test/offer.test.ts`                                                                   |
| PR-03 | Abschnitte mit `data-kit="steps"`, `about`, `faq`, `contact`; vollständige Musterseite und Seite nur mit Pflichtangaben; Laden der Angaben, Prüfung vor dem Push | ohne Telefon und Mail → Build bricht ab; Frage per Tastatur auf und zu; echte Angaben und `CI=1` → Abbruch; echter Wert im Commit → Push bricht ab, Meldung ohne den Wert | `apps/site-kit-demo/e2e/components.spec.ts`, `optional.spec.ts`, `keyboard.spec.ts`, `packages/site-kit/test/contact.test.ts`, `private.test.ts` |
| PR-04 | Seiten von Pilotseite A mit Beispielwerten                                                                                                                       | Telefonlink → `tel:` mit Beispielnummer                                                                                                                                   | im Kundenrepo `test/site.spec.ts`                                                                                                                |
| PR-05 | `business` in `SiteLayout`; `sitemap.xml` und `robots.txt` im Build                                                                                              | ohne `areaServed` → Build bricht ab; `live: false` → keine Sitemap                                                                                                        | `packages/site-kit/test/discovery.test.ts`, `apps/site-kit-demo/e2e/discovery.spec.ts`                                                           |
| PR-06 | Upload-Skript                                                                                                                                                    | eine Seite ohne `noindex` oder fehlender Header → kein Upload; Adresse ohne Anmeldung offen → kein Upload                                                                 | `tools/site-preview/test/upload.test.ts`                                                                                                         |
| PR-07 | Seiten von Pilotseite B mit Beispielwerten                                                                                                                       | gemeinsame Prüfungen grün                                                                                                                                                 | im Kundenrepo `test/site.spec.ts`                                                                                                                |

## Risiken

| Risiko                                                    | Gegenmaßnahme                                                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Cloud-KI liest trotz Sperre echte Angaben                 | Ordner außerhalb der Repos, Sperre mit erfundener Datei prüfen; hält sie nicht, eigenes Benutzerkonto |
| Prüfung vor dem Push übersieht umgeformte Werte           | Beispielwerte bleiben Pflicht, nur der Inhaber pusht                                                  |
| Vorschau ist ohne Anmeldung erreichbar                    | Upload-Skript prüft vorher und nachher; Restrisiko akzeptiert (Abschnitt „Vorschau“)                  |
| Pilotseite A hat noch keine Fotos und kein Logo als Datei | Beispielbilder; echte Bilder setzt der Inhaber lokal ein (Frage 4 der Spec)                           |
| Pilotseite B sieht nach der Umstellung anders aus         | der Inhaber vergleicht und bestätigt                                                                  |

## Schätzung

Soll: rund 8 Stunden Arbeitszeit der KI-Modelle für das ganze Vorhaben, ohne Wartezeit und ohne die Schritte des Inhabers. Das ist eine Annahme; für dieses Vorgehen gibt es noch keine Vergleichswerte.

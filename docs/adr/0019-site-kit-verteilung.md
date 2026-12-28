# ADR 0019 – Site-Kit: Quellpaket per Git-Tag, Kundenseiten in eigenen Repos

> Status: **Vorgeschlagen** · Stand: 2026-12-27
> Bezug: `specs/11-site-kit/spec.md` (AK-2, AK-10, AK-11, AK-16), `specs/11-site-kit/plan.md`, ADR 0014, Constitution XI, XIII, XV

## Kontext

Kundenseiten liegen in eigenen privaten Repos, das Kit liegt öffentlich in `werkstatt`. Eine Kundenseite darf sich nur ändern, wenn der Inhaber dort eine neue Fassung übernimmt.

## Optionen

|                      | Git-Abhängigkeit mit Tag               | npm-Registry oder GitHub Packages | Kopie in jedes Repo       |
| -------------------- | -------------------------------------- | --------------------------------- | ------------------------- |
| Feste Fassung        | ja, Lockfile hält Commit und Prüfsumme | ja                                | ja                        |
| Zusätzlicher Aufwand | Tag setzen                             | Konto, Token, Veröffentlichung    | Abgleich von Hand         |
| Korrektur übernehmen | Tag in `package.json` ändern           | Version ändern                    | jede Kopie einzeln ändern |
| Passt zu AK-11       | ja                                     | ja                                | nein                      |

## Entscheidung

- `packages/site-kit` enthält Astro-Bauteile als Quelltext, ohne Build-Schritt. Astro übersetzt sie in der Kundenseite.
- Kundenseiten binden es als `github:codeslage/werkstatt#site-kit-vX.Y.Z&path:/packages/site-kit` ein und installieren mit eingefrorenem Lockfile.
- Die Installation eines Unterordners an einem festen Commit wurde am 2026-12-27 mit pnpm 12.23 an `packages/config` ausprobiert, auch mit eingefrorenem Lockfile. Mit Tags prüft sie Schritt 4 an einem Test-Repo und Schritt 5 am ersten echten Tag.
- Tags `site-kit-v*` werden nie verschoben. Eine Korrektur bekommt eine neue Nummer.

## Folgen

- Das Paket darf keine `workspace:`-Abhängigkeit zur Laufzeit haben; Astro ist eine Peer-Abhängigkeit.
- `packages/ui` aus `02-architektur.md` bleibt für spätere Apps mit Next.js vorgesehen. Das Site-Kit deckt nur Webseiten ab.
- Eine Registry kommt erst infrage, wenn jemand außerhalb von codeslage das Kit nutzt.

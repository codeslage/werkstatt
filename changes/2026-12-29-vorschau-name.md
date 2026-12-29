# Change: Eigener Name für die Vorschau-Adresse

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-29
> Bezug: `CONSTITUTION.md`, `docs/adr/0020-geschuetzte-vorschau.md`, `specs/11-site-kit/spec.md` (AK-17)
> Notfall: nein

**Einstufung K:** Ändert Infrastruktur und ein ADR, aber keine Sperre und kein Akzeptanzkriterium.

## Ziel

Der Inhaber möchte einer Vorschau einen sprechenden Namen geben, statt `vorschau-a` oder `vorschau-b`. Der Name steht nicht im öffentlichen Repo, sondern wie die Mail-Liste im privaten Ordner.

## Änderung

| Datei                      | Änderung                                                                     |
| -------------------------- | ---------------------------------------------------------------------------- |
| `infra/tofu/previews/`     | neue Variable `preview_names`; ohne Angabe bleibt `vorschau-<kennung>`       |
| `tools/site-preview/`      | liest die Adresse aus dem Pages-Projekt, statt sie aus der Kennung zu bilden |
| ADR 0020, `kundenseite.md` | eigener Name beschrieben, mit Hinweis auf die öffentliche Sichtbarkeit       |

Projekt, Access-Anwendung und Mail-Liste behalten die Kennung. Bestehende Vorschauen ohne eigenen Namen ändern sich nicht.

**Plan-Auszug** (Inhaber, 2026-12-29, Kennung `b` mit eigenem Namen, bereinigt): `Plan: 5 to add, 0 to change, 0 to destroy.`

```text
cloudflare_dns_record.preview["b"]: create
cloudflare_pages_domain.preview["b"]: create
cloudflare_pages_project.preview["b"]: create
cloudflare_zero_trust_access_application.preview["b"]: create
cloudflare_zero_trust_access_policy.preview["b"]: create
```

## Risiko & Rückweg

- Der Name ist über DNS und Zertifikatslisten öffentlich sichtbar. Deshalb höchstens ein Vorname, mit Einverständnis des Kunden.
- Fehlt die Variable bei einem späteren Lauf, plant OpenTofu die Rückbenennung. Der Plan wird vor jeder Anwendung gelesen.
- Bei einer Umbenennung könnte die neue Adresse vor der Sperre erreichbar sein. Deshalb wird nur leer angelegt, nie mit Inhalt umbenannt (Runbook).
- Hat ein Projekt keine oder mehrere Vorschau-Adressen, bricht der Upload ab.
- Rückweg: Revert; ein Name wird durch Entfernen aus der privaten Datei zurückgenommen.

## Nachweis

| Prüfung                                                      | Testart                         | Ergebnis |
| ------------------------------------------------------------ | ------------------------------- | -------- |
| Upload prüft die Sperre am eigenen Namen, vorher und nachher | automatisiert                   | ✅       |
| Ohne Namen unveränderte Adressen, ungültige Namen abgelehnt  | `tofu test` mit Attrappe, CI    | ✅       |
| Plan ändert nichts an der bestehenden Vorschau               | manuell, Inhaber liest den Plan | ✅       |

## Modell und Arbeitszeit

| Was       | Modell          | Start | Ende  | Dauer |
| --------- | --------------- | ----- | ----- | ----- |
| Umsetzung | Claude Opus 5.6 | 13:53 | 13:56 | 3 min |

## Constitution-Kurzcheck

| Artikel           | Bewertung | Anmerkung                                         |
| ----------------- | --------- | ------------------------------------------------- |
| VII Sicher        | ✅        | Sperre unverändert, Name wird geprüft             |
| VIII Datenschutz  | ✅        | Name nur privat gespeichert, Einverständnis nötig |
| XII Dokumentieren | ✅        | ADR und Runbook angepasst                         |

## Review

### PR #154, Head dcd0a52 · ❌ blockiert

- 🔴 GPT-6.2 Sol · `infra/tofu/previews/pages.tf:9` · `preview_names = { b = "vorschau-a" }` gibt zwei Projekten dieselbe Adresse → berechnete Namen auf Eindeutigkeit prüfen, mit Regressionstest
  Umsetzung: Standardname einer anderen Kennung wird abgelehnt; `tofu test` im Repo und in der CI
- 🔴 GPT-6.2 Sol · `tools/site-preview/src/cloudflare.ts:58` · verschachtelte Listen und `vorschau--` werden akzeptiert → als Liste von Texten prüfen, gleiche Grenzen wie in OpenTofu
  Umsetzung: beides geprüft, mit Tests
- 🔴 GPT-6.2 Sol · `tools/site-preview/src/upload.ts:81` · beim Stil-Upload wird die eigene Domain danach nicht geprüft → in die Nachprüfung aufnehmen
  Umsetzung: Domain wird immer nachgeprüft, mit Alarmtest
- 🔴 GPT-6.2 Sol · `docs/runbooks/kundenseite.md:57` · eine Umbenennung kann einen DNS-Eintrag löschen, die Freigabe fehlt im Ablauf → Freigabe vor `apply` aufnehmen
  Umsetzung: im Runbook ergänzt
- 🔴 GPT-6.2 Sol · Change-Seite · Plan-Auszug und Freigabe fehlen → vor dem Merge festhalten
  Umsetzung: Plan-Auszug steht unter „Änderung“, die Freigabe unter „Freigabe“
- 🔴 GPT-6.2 Sol · `specs/11-site-kit/plan.md:171` · der Vertrag nennt noch die feste Domain → anpassen
  Umsetzung: Variable, Schnittstelle und Nachprüfung ergänzt

Checkliste 1–12: ✅ 1, 6, 7, 9 · 🔴 2, 3, 4, 5, 8, 11, 12 · – 10

### Nachprüfung, Head 1dc6543 · ❌ blockiert

Befunde 1, 2, 3 und 6 behoben, 4 teilweise, 5 offen. Neu:

- 🔴 GPT-6.2 Sol · `infra/tofu/previews/pages.tf:36` · beim Umbenennen kann die neue Adresse einen vorhandenen Entwurf ausliefern, bevor Access greift → Wechsel absichern, neue Adresse erst nach nachgewiesener Sperre mit Kundeninhalten nutzen
  Umsetzung: Umbenennen mit Inhalt im Runbook ausgeschlossen; neue Namen nur für leere Projekte, danach die Probe. Keine feste Reihenfolge im Code, weil Access vor der Domain deren Einrichtung stören kann
- 🔴 GPT-6.2 Sol · `docs/runbooks/kundenseite.md:56` · der Befehlsblock führt von `plan` direkt zu `apply` → trennen
  Umsetzung: `apply` steht getrennt nach Prüfung und Freigabe
- 🔴 GPT-6.2 Sol · `infra/tofu/previews/variables.tf:30` · `preview_names = null` bricht ab → `nullable = false`
  Umsetzung: ergänzt, mit Test

Checkliste 1–12: ✅ 1, 9 · 🔴 2–8, 11, 12 · – 10

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-29 (im Chat, nach Vorlage des Plan-Auszugs; Merge bei grüner CI)

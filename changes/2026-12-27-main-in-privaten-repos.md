# Change: `main` in privaten Repos

> Klasse: **K** · Status: **Freigegeben** · Stand: 2026-12-27
> Bezug: `CONSTITUTION.md` (v1.5.0, Artikel III), `docs/prozess/governance.md`, `specs/11-site-kit/plan.md`
> Notfall: nein

**Einstufung K:** Ändert eine Regel mit Wirkung auf die Sicherheit der Repos. Neue AKs gibt es nicht. Der Change kommt mit dem Plan zu Vorhaben 11 (#144), weil dieser ihn voraussetzt.

## Ziel

GitHub Free kann `main` in privaten Repos nicht schützen (P1 in Plan 05). Artikel III verlangte es trotzdem. Die Kundenseiten liegen in privaten Repos, und das Vorhaben darf keine Zusatzkosten verursachen (AK-16).

## Änderung

| Datei                                      | Änderung                                                                                                             |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `CONSTITUTION.md`                          | 1.5.0 (MINOR): Git-Hook sperrt direkte Pushes, Merge nur per PR mit grüner CI, wenn der Tarif keinen Schutz bietet   |
| `specs/11-site-kit/`                       | Constitution-Check, Plan und Tasks angeglichen                                                                       |
| `docs/prozess/release.md`, `governance.md` | CI-Nachweis auf dem geprüften Head statt Pflicht-Check in privaten Repos ohne Branch-Schutz; Übergang bis 2027-01-31 |

**Laufende Vorhaben** (`governance.md`, MINOR): Bestehende Specs bleiben gültig. Öffentliche Repos sind nicht betroffen, dort gilt der Schutz durch GitHub weiter.

**Übergang bis 2027-01-31:** Geprüft am 2026-12-27: In keinem der bestehenden privaten Repos gibt es den Git-Hook. Bis zur Frist gilt dort: Änderungen an `main` nur per PR, ohne technische Sperre. Die Hooks kommen als eigener Change; verantwortlich ist der Inhaber, umgesetzt wird er von Claude in seinem Auftrag bis 2027-01-31. Derselbe Change richtet dort `ci-ok` ein, wo er fehlt. Abnahme je Repo mit protokolliertem Versuch: Push nach `main` scheitert, derselbe Commit auf einen Feature-Branch gelingt. Neue private Repos bekommen den Hook sofort.

## Risiko & Rückweg

- Ein Git-Hook wirkt nur, wo er eingerichtet ist, und lässt sich umgehen. Deshalb gilt die Regel nur, solange der Inhaber als einzige Person Schreibrecht hat (`release.md`, Prüfung vor jedem Merge).
- Rückweg: Revert und GitHub Team buchen.

## Nachweis

| Prüfung                                   | Testart                      | Ergebnis                               |
| ----------------------------------------- | ---------------------------- | -------------------------------------- |
| Rechtschreibung, Formatierung, Spec-Check | automatisiert (lokal)        | ✅                                     |
| Hook sperrt direkten Push auf `main`      | automatisiert, je Kundenrepo | in T-12, T-16 und T-24 von Vorhaben 11 |

## Modell und Arbeitszeit

Claude Opus 5.6, Ausweichmodell Claude Sonnet 5.5. Die Zeit steht in `specs/11-site-kit/zeiten.md`.

## Constitution-Kurzcheck

| Artikel             | Bewertung | Anmerkung                               |
| ------------------- | --------- | --------------------------------------- |
| III Kleine Schritte | ✅        | Artikel geändert                        |
| XI Einfach          | ✅        | kein bezahlter Tarif nur für zwei Repos |

## Review

Liegt mit dem Review des Plans in `specs/11-site-kit/reviews/plan-review.md`.

## Freigabe

Freigegeben durch den Inhaber am: 2026-12-27 (Auswahl im Chat, Wortlaut vorgelegt; ebenso die Übergangsfrist bis 2027-01-31)
